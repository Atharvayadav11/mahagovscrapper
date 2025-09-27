import qs from 'qs';
import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs/promises';
import { addCoordinatesToFIR } from './police-station-coordinates.js';
import { insertFIRData, connectToMongoDB, closeMongoDBConnection } from './mongodb-connection.js';

// Function to parse AJAX response from ASP.NET
function parseAjaxResponse(responseText) {
    const parts = responseText.split('|');
    const result = {
        viewState: null,
        eventValidation: null,
        previousPage: null,
        html: null
    };

    for (let i = 0; i < parts.length; i++) {
        if (parts[i] === 'hiddenField' && i + 2 < parts.length) {
            const fieldName = parts[i + 1];
            const fieldValue = parts[i + 2];

            if (fieldName === '__VIEWSTATE') {
                result.viewState = fieldValue;
            } else if (fieldName === '__EVENTVALIDATION') {
                result.eventValidation = fieldValue;
            } else if (fieldName === '__PREVIOUSPAGE') {
                result.previousPage = fieldValue;
            }
        } else if (parts[i] === 'updatePanel' && i + 2 < parts.length) {
            result.html = parts[i + 2];
        }
    }

    return result;
}

// Function to add delay between requests
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Function to parse FIR data from HTML table
function parseFIRData(html) {
    const $ = cheerio.load(html);
    const firRecords = [];

    // Debug: Check if we can find any tables
    const tables = $('table');
    console.log(`🔍 Found ${tables.length} tables in HTML`);

    // Look for the specific table structure that contains FIR data
    $('table tr').each((index, element) => {
        if (index === 0) return; // Skip header row

        const columns = $(element).find('td');
        
        // Debug: Log first few rows to understand structure
        if (index <= 3) {
            console.log(`🔍 Row ${index}: ${columns.length} columns`);
            columns.each((colIndex, col) => {
                const text = $(col).text().trim().substring(0, 50);
                console.log(`  Column ${colIndex}: "${text}${text.length === 50 ? '...' : ''}"`);
            });
        }
        
        // Check if this row has the expected number of columns (10 columns based on the working data)
        if (columns.length >= 10) {
            const srNo = columns.eq(0).text().trim();
            const state = columns.eq(1).text().trim();
            const district = columns.eq(2).text().trim();
            const policeStation = columns.eq(3).text().trim();
            const year = columns.eq(4).text().trim();
            const firNumber = columns.eq(5).text().trim();
            const registrationDate = columns.eq(6).text().trim();
            const firNoWithYear = columns.eq(7).text().trim();
            const sections = columns.eq(8).text().trim();
            const downloadButton = columns.eq(9).find('a, button').length > 0;

            // Only add if we have meaningful data (srNo should be a number and state should be MAHARASHTRA)
            if (srNo && !isNaN(parseInt(srNo)) && state === 'MAHARASHTRA') {
                firRecords.push({
                    srNo: parseInt(srNo),
                    state: state,
                    district: district,
                    policeStation: policeStation,
                    year: parseInt(year),
                    firNumber: firNumber,
                    registrationDate: registrationDate,
                    firNoWithYear: firNoWithYear,
                    sections: sections,
                    hasDownloadButton: downloadButton
                });
            }
        }
    });

    console.log(`📊 Parsed ${firRecords.length} valid FIR records`);
    return firRecords;
}

// Function to read tokens from text files
async function readTokens() {
    try {
        const viewState = await fs.readFile('./viewstate.txt', 'utf8');
        const eventValidation = await fs.readFile('./eventvalidation.txt', 'utf8');
        
        // Clean up the tokens (remove instructions and trim whitespace)
        const cleanViewState = viewState.split('\n')[0].trim();
        const cleanEventValidation = eventValidation.split('\n')[0].trim();
        
        if (cleanViewState.includes('PASTE_YOUR') || cleanEventValidation.includes('PASTE_YOUR')) {
            throw new Error('Please update viewstate.txt and eventvalidation.txt with actual token values');
        }
        
        return {
            viewState: cleanViewState,
            eventValidation: cleanEventValidation
        };
    } catch (error) {
        console.error('Error reading token files:', error.message);
        throw error;
    }
}

// Function to get initial page with search parameters
async function getInitialFIRPage() {
    const tokens = await readTokens();
    
    const data = qs.stringify({
        '__EVENTTARGET': '',
        '__EVENTARGUMENT': '',
        '__LASTFOCUS': '',
        '__VIEWSTATE': tokens.viewState,
        '__VIEWSTATEGENERATOR': '6F2EA376',
        '__VIEWSTATEENCRYPTED': '',
        '__PREVIOUSPAGE': 'nhgJBOtfEDiwACsxjZoYM4wlPMu_YIXUWb1VV-64CDRJ_c7xUWTT5Ov0w91UU60i9OiDWOnw_9ud49VQmEstQkjRjJMJu6Aco87ja0e17wQdpqfV0',
        '__EVENTVALIDATION': tokens.eventValidation,
        'ctl00$hdnSessionIdleTime': '',
        'ctl00$hdnUserUniqueId': '',
        'ctl00$ContentPlaceHolder1$txtDateOfRegistrationFrom': '03/06/2025',
        'ctl00$ContentPlaceHolder1$meeDateOfRegistrationFrom_ClientState': '',
        'ctl00$ContentPlaceHolder1$txtDateOfRegistrationTo': '15/08/2025',
        'ctl00$ContentPlaceHolder1$meeDateOfRegistrationTo_ClientState': '',
        'ctl00$ContentPlaceHolder1$ddlDistrict': '19408', // You can change this district code
        'ctl00$ContentPlaceHolder1$ddlPoliceStation': '',
        'ctl00$ContentPlaceHolder1$txtFirno': '',
        'ctl00$ContentPlaceHolder1$btnSearch': 'Search',
        'ctl00$ContentPlaceHolder1$ucRecordView$ddlPageSize': '0',
        'ctl00$ContentPlaceHolder1$ucGridRecordView$txtPageNumber': ''
    });

    const config = {
        method: 'post',
        url: 'https://citizen.mahapolice.gov.in/Citizen/MH/PublishedFIRs.aspx',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
            'Accept-Encoding': 'gzip, deflate, br, zstd',
            'Accept-Language': 'en-GB,en-US;q=0.9,en;q=0.8,hi;q=0.7',
            'Cache-Control': 'max-age=0',
            'Cookie': 'ASP.NET_SessionId=035lhcnrqkcqnld3biop2d0q; _gid=GA1.3.265544424.1758874524; _ga_T1TBZ3G81R=GS2.1.s1758946775$o3$g1$t1758947066$j60$l0$h0; _gat_gtag_UA_114501697_2=1; _ga_GNDPQXSHPR=GS2.1.s1758950923$o3$g1$t1758951367$j60$l0$h0; _ga=GA1.1.1545618071.1758874524',
            'DNT': '1',
            'Origin': 'https://citizen.mahapolice.gov.in',
            'Referer': 'https://citizen.mahapolice.gov.in/Citizen/MH/PublishedFIRs.aspx',
            'Sec-CH-UA': '"Chromium";v="140", "Not=A?Brand";v="24", "Google Chrome";v="140"',
            'Sec-CH-UA-Mobile': '?0',
            'Sec-CH-UA-Platform': '"macOS"',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-User': '?1',
            'Upgrade-Insecure-Requests': '1',
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
        },
        data: data,
        timeout: 30000
    };

    try {
        const response = await axios.request(config);
        return response.data;
    } catch (error) {
        console.error('Error fetching initial page:', error.message);
        throw error;
    }
}

// Function to get subsequent pages using pagination
async function getFIRPageWithAjax(pageNumber, viewStateData) {
    const data = qs.stringify({
        '__EVENTTARGET': 'ctl00$ContentPlaceHolder1$ucGridRecordView',
        '__EVENTARGUMENT': `Page$${pageNumber}`,
        '__LASTFOCUS': '',
        '__VIEWSTATE': viewStateData.viewState,
        '__VIEWSTATEGENERATOR': viewStateData.viewStateGenerator || '6F2EA376',
        '__VIEWSTATEENCRYPTED': '',
        '__PREVIOUSPAGE': viewStateData.previousPage,
        '__EVENTVALIDATION': viewStateData.eventValidation,
        'ctl00$hdnSessionIdleTime': '',
        'ctl00$hdnUserUniqueId': '',
        'ctl00$ContentPlaceHolder1$txtDateOfRegistrationFrom': '03/06/2025',
        'ctl00$ContentPlaceHolder1$meeDateOfRegistrationFrom_ClientState': '',
        'ctl00$ContentPlaceHolder1$txtDateOfRegistrationTo': '15/08/2025',
        'ctl00$ContentPlaceHolder1$meeDateOfRegistrationTo_ClientState': '',
        'ctl00$ContentPlaceHolder1$ddlDistrict': '19371',
        'ctl00$ContentPlaceHolder1$ddlPoliceStation': '',
        'ctl00$ContentPlaceHolder1$txtFirno': '',
        'ctl00$ContentPlaceHolder1$btnSearch': 'Search',
        'ctl00$ContentPlaceHolder1$ucRecordView$ddlPageSize': '50',
        'ctl00$ContentPlaceHolder1$ucGridRecordView$txtPageNumber': pageNumber.toString()
    });

    const config = {
        method: 'post',
        url: 'https://citizen.mahapolice.gov.in/Citizen/MH/PublishedFIRs.aspx',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
            'Accept-Encoding': 'gzip, deflate, br, zstd',
            'Accept-Language': 'en-GB,en-US;q=0.9,en;q=0.8,hi;q=0.7',
            'Cache-Control': 'max-age=0',
            'Cookie': 'ASP.NET_SessionId=035lhcnrqkcqnld3biop2d0q; _gid=GA1.3.265544424.1758874524; _ga_T1TBZ3G81R=GS2.1.s1758946775$o3$g1$t1758947066$j60$l0$h0; _gat_gtag_UA_114501697_2=1; _ga_GNDPQXSHPR=GS2.1.s1758950923$o3$g1$t1758951367$j60$l0$h0; _ga=GA1.1.1545618071.1758874524',
            'DNT': '1',
            'Origin': 'https://citizen.mahapolice.gov.in',
            'Referer': 'https://citizen.mahapolice.gov.in/Citizen/MH/PublishedFIRs.aspx',
            'Sec-CH-UA': '"Chromium";v="140", "Not=A?Brand";v="24", "Google Chrome";v="140"',
            'Sec-CH-UA-Mobile': '?0',
            'Sec-CH-UA-Platform': '"macOS"',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-User': '?1',
            'Upgrade-Insecure-Requests': '1',
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
        },
        data: data,
        timeout: 30000
    };

    try {
        const response = await axios.request(config);
        return response.data;
    } catch (error) {
        console.error(`Error fetching page ${pageNumber}:`, error.message);
        throw error;
    }
}

// Function to save data to JSON file
async function saveToJSON(data, filename) {
    try {
        await fs.writeFile(filename, JSON.stringify(data, null, 2));
        console.log(`✅ Data saved to ${filename}`);
    } catch (error) {
        console.error('Error saving to JSON:', error.message);
    }
}

// Function to save raw HTML for debugging
async function saveDebugHTML(html, filename) {
    try {
        await fs.writeFile(filename, html);
        console.log(`🐛 Debug HTML saved to ${filename}`);
    } catch (error) {
        console.error('Error saving debug HTML:', error.message);
    }
}

// Main scraping function
async function scrapeFIRData() {
    const allFIRData = [];
    const seenFIRNumbers = new Set(); // Track unique FIR numbers
    let currentViewState = null;
    let successfulPages = 0;
    let consecutiveErrors = 0;
    const maxConsecutiveErrors = 3;
    const delayBetweenRequests = 3000; // 3 seconds delay
    const maxPages = 50; // Limit to prevent infinite scraping

    console.log('🚀 Starting FIR data scraping...\n');

    try {
        // Connect to MongoDB
        await connectToMongoDB();
        console.log('✅ Connected to MongoDB');
        // Step 1: Get initial page
        console.log('📄 Fetching initial page...');
        const initialResponse = await getInitialFIRPage();
        
        // Save debug HTML for initial page
        await saveDebugHTML(initialResponse, 'debug-initial-page.html');
        
        // Parse the initial response to extract viewstate and validation tokens
        // Since this is not an AJAX response, we need to extract from HTML
        const $ = cheerio.load(initialResponse);
        const viewState = $('input[name="__VIEWSTATE"]').val();
        const eventValidation = $('input[name="__EVENTVALIDATION"]').val();
        const previousPage = $('input[name="__PREVIOUSPAGE"]').val();

        if (!viewState || !eventValidation) {
            throw new Error('Could not extract viewstate or validation tokens from initial page');
        }

        console.log('✅ Extracted viewstate and validation tokens');

        // Parse initial page data
        const initialData = parseFIRData(initialResponse);
        if (initialData.length > 0) {
            // Filter out duplicates
            const uniqueInitialData = initialData.filter(fir => {
                if (seenFIRNumbers.has(fir.firNoWithYear)) {
                    console.log(`⚠️  Duplicate FIR found: ${fir.firNoWithYear}`);
                    return false;
                }
                seenFIRNumbers.add(fir.firNoWithYear);
                return true;
            });
            
            allFIRData.push(...uniqueInitialData);
            console.log(`✅ Initial page: Found ${uniqueInitialData.length} unique FIR records (${initialData.length} total, ${initialData.length - uniqueInitialData.length} duplicates skipped)`);

            if (uniqueInitialData.length > 0) {
                successfulPages++;

                // Add coordinates and save initial data to MongoDB
                try {
                    const initialDataWithCoords = await addCoordinatesToFIR(uniqueInitialData);
                    const result = await insertFIRData(initialDataWithCoords);
                    console.log(`💾 Initial page: Saved ${initialDataWithCoords.length} records to MongoDB`);
                } catch (error) {
                    console.error(`❌ Initial page: Error saving to MongoDB:`, error.message);
                }
            }
        }

        // Set up viewstate for pagination
        currentViewState = {
            viewState: viewState,
            eventValidation: eventValidation,
            previousPage: previousPage,
            viewStateGenerator: '6F2EA376'
        };

        // Step 2: Scrape additional pages
        for (let pageNum = 2; pageNum <= maxPages; pageNum++) {
            try {
                console.log(`📄 Fetching page ${pageNum}...`);

                // Add delay to be respectful to the server
                await delay(delayBetweenRequests);

                const pageResponse = await getFIRPageWithAjax(pageNum, currentViewState);
                
                // Save debug HTML for first few pages
                if (pageNum <= 3) {
                    await saveDebugHTML(pageResponse, `debug-page-${pageNum}.html`);
                }
                
                const pageData = parseFIRData(pageResponse);

                if (pageData.length === 0) {
                    console.log(`⚠️  Page ${pageNum}: No data found - reached end of results`);
                    break;
                }

                // Filter out duplicates
                const uniquePageData = pageData.filter(fir => {
                    if (seenFIRNumbers.has(fir.firNoWithYear)) {
                        console.log(`⚠️  Page ${pageNum}: Duplicate FIR found: ${fir.firNoWithYear}`);
                        return false;
                    }
                    seenFIRNumbers.add(fir.firNoWithYear);
                    return true;
                });

                if (uniquePageData.length === 0) {
                    console.log(`⚠️  Page ${pageNum}: All ${pageData.length} records were duplicates - stopping`);
                    break;
                }

                allFIRData.push(...uniquePageData);
                console.log(`✅ Page ${pageNum}: Found ${uniquePageData.length} unique FIR records (${pageData.length} total, ${pageData.length - uniquePageData.length} duplicates skipped) (Total: ${allFIRData.length})`);
                successfulPages++;
                consecutiveErrors = 0;

                // Add coordinates and save to MongoDB
                try {
                    const pageDataWithCoords = await addCoordinatesToFIR(uniquePageData);
                    const result = await insertFIRData(pageDataWithCoords);
                    console.log(`💾 Page ${pageNum}: Saved ${pageDataWithCoords.length} records to MongoDB`);
                } catch (error) {
                    console.error(`❌ Page ${pageNum}: Error saving to MongoDB:`, error.message);
                }

                // Update viewstate for next request (extract from response)
                const page$ = cheerio.load(pageResponse);
                const newViewState = page$('input[name="__VIEWSTATE"]').val();
                const newEventValidation = page$('input[name="__EVENTVALIDATION"]').val();

                if (newViewState) {
                    currentViewState.viewState = newViewState;
                    console.log(`🔄 Page ${pageNum}: Updated viewstate`);
                } else {
                    console.log(`⚠️  Page ${pageNum}: No new viewstate found`);
                }
                
                if (newEventValidation) {
                    currentViewState.eventValidation = newEventValidation;
                    console.log(`🔄 Page ${pageNum}: Updated event validation`);
                } else {
                    console.log(`⚠️  Page ${pageNum}: No new event validation found`);
                }

                // Check if we can find pagination info
                const paginationInfo = page$('.pagination, .pager, .gridpager').text();
                if (paginationInfo) {
                    console.log(`📄 Page ${pageNum}: Pagination info: ${paginationInfo.trim()}`);
                }

            } catch (error) {
                consecutiveErrors++;
                console.error(`❌ Error on page ${pageNum}:`, error.message);

                if (consecutiveErrors >= maxConsecutiveErrors) {
                    console.log(`💥 Stopping after ${maxConsecutiveErrors} consecutive errors`);
                    break;
                }

                console.log(`⏳ Waiting longer before retry... (${consecutiveErrors}/${maxConsecutiveErrors})`);
                await delay(delayBetweenRequests * 2);
            }
        }

    } catch (error) {
        console.error('💥 Fatal error in scraping process:', error.message);
    } finally {
        // Close MongoDB connection
        await closeMongoDBConnection();
        console.log('🔌 MongoDB connection closed');
    }

    console.log('\n📊 SCRAPING COMPLETED!');
    console.log(`✅ Successfully scraped ${successfulPages} pages`);
    console.log(`📝 Total FIR records collected: ${allFIRData.length}`);

    // Save data to JSON file (with coordinates)
    if (allFIRData.length > 0) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `fir-data-${timestamp}.json`;
        const allDataWithCoords = await addCoordinatesToFIR(allFIRData);
        await saveToJSON(allDataWithCoords, filename);
    }

    return allFIRData;
}

// Export the main function
export { scrapeFIRData };

// Run the scraper if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    scrapeFIRData().catch(console.error);
}
