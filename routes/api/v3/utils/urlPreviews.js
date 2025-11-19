import fetch from 'node-fetch';
import parser from 'node-html-parser';

// Function to sanitize HTML content to prevent XSS attacks
function sanitizeHTML(html) {
    // Remove script tags and their content
    html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    // Remove javascript: protocols
    html = html.replace(/javascript:/gi, '');
    
    // Remove event handlers (onclick, onload, etc.)
    html = html.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
    
    // Remove dangerous attributes
    html = html.replace(/\s*(on\w+|javascript:|data:)\s*=\s*["'][^"']*["']/gi, '');
    
    return html;
}

async function getURLPreview(url){
    try {
        // Fetch the webpage content with user-agent to avoid being blocked
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; WebsiteSharer/1.0; +https://example.com/bot)'
            }
        });
        
        // Handle rate limiting (429) with helpful message
        if (response.status === 429) {
            const retryAfter = response.headers.get('Retry-After');
            const message = retryAfter 
                ? `Rate limited. Please try again after ${retryAfter} seconds.`
                : 'Rate limited. Too many requests. Please wait a moment and try again.';
            throw new Error(message);
        }
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const html = await response.text();
        const root = parser.parse(html);

        // Extract OpenGraph meta tags
        const metaTags = root.querySelectorAll('meta');
        let ogUrl = url;
        let ogTitle = '';
        let ogImage = '';
        let ogDescription = '';
        let ogSiteName = '';
        let ogType = '';
        let ogLocale = '';

        // Parse meta tags for OpenGraph data
        metaTags.forEach(tag => {
            const property = tag.getAttribute('property');
            const content = tag.getAttribute('content');
            const name = tag.getAttribute('name');

            if (property) {
                switch (property) {
                    case 'og:url':
                        ogUrl = content;
                        break;
                    case 'og:title':
                        ogTitle = content;
                        break;
                    case 'og:image':
                        ogImage = content;
                        break;
                    case 'og:description':
                        ogDescription = content;
                        break;
                    case 'og:site_name':
                        ogSiteName = content;
                        break;
                    case 'og:type':
                        ogType = content;
                        break;
                    case 'og:locale':
                        ogLocale = content;
                        break;
                }
            }
        });

        // Fallback to title tag if og:title is missing
        if (!ogTitle) {
            const titleTag = root.querySelector('title');
            if (titleTag) {
                ogTitle = titleTag.textContent.trim();
            } else {
                ogTitle = url;
            }
        }

        // Sanitize all text content to prevent XSS
        ogUrl = sanitizeHTML(ogUrl);
        ogTitle = sanitizeHTML(ogTitle);
        ogImage = sanitizeHTML(ogImage);
        ogDescription = sanitizeHTML(ogDescription);
        ogSiteName = sanitizeHTML(ogSiteName);
        ogType = sanitizeHTML(ogType);
        ogLocale = sanitizeHTML(ogLocale);

        // Create HTML preview with enhanced styling and security
        let previewHTML = `<div style="max-width: 320px; border: solid 2px #e1e5e9; padding: 15px; text-align: center; border-radius: 12px; box-shadow: 0 4px 8px rgba(0,0,0,0.15); background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%); margin: 10px auto; transition: transform 0.2s ease, box-shadow 0.2s ease;" onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 12px rgba(0,0,0,0.2)'" onmouseout="this.style.transform='translateY(0px)'; this.style.boxShadow='0 4px 8px rgba(0,0,0,0.15)'">`;
        
        previewHTML += `<a href="${ogUrl}" style="text-decoration: none; color: inherit; display: block;">`;
        
        if (ogSiteName && ogType) {
            previewHTML += `<div style="font-size: 10px; color: #6c757d; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; font-weight: 600;">${ogSiteName} • ${ogType}</div>`;
        } else if (ogSiteName) {
            previewHTML += `<div style="font-size: 10px; color: #6c757d; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; font-weight: 600;">${ogSiteName}</div>`;
        }
        
        if (ogTitle) {
            previewHTML += `<h3 style="font-size: 16px; margin: 0 0 12px 0; color: #212529; font-weight: 600; line-height: 1.3;">${ogTitle}</h3>`;
        }
        
        if (ogImage) {
            previewHTML += `<img src="${ogImage}" style="max-height: 200px; max-width: 290px; border-radius: 8px; margin: 8px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">`;
        }
        
        previewHTML += `</a>`;
        
        if (ogDescription) {
            previewHTML += `<p style="font-size: 13px; margin: 12px 0 8px 0; color: #495057; line-height: 1.5; text-align: left;">${ogDescription}</p>`;
        }

        if (ogLocale) {
            previewHTML += `<div style="font-size: 10px; color: #adb5bd; margin-top: 8px; text-align: right;">${ogLocale}</div>`;
        }

        previewHTML += `</div>`;

        return previewHTML;

    } catch (error) {
        console.error('Error fetching URL preview:', error);
        
        // Handle rate limiting errors with a more user-friendly message
        if (error.message.includes('Rate limited') || error.message.includes('429')) {
            return `<div style="max-width: 320px; border: solid 2px #ffc107; padding: 15px; text-align: center; border-radius: 12px; background: #fff3cd; color: #856404; margin: 10px auto;">
                <strong>Rate Limited</strong><br/>
                The website is temporarily blocking requests. Please wait a moment and try again.
            </div>`;
        }
        
        // Handle timeout errors
        if (error.message.includes('timeout') || error.name === 'AbortError') {
            return `<div style="max-width: 320px; border: solid 2px #ffc107; padding: 15px; text-align: center; border-radius: 12px; background: #fff3cd; color: #856404; margin: 10px auto;">
                <strong>Request Timeout</strong><br/>
                The website took too long to respond. Please try again later.
            </div>`;
        }
        
        // Generic error message
        return `<div style="max-width: 320px; border: solid 2px #dc3545; padding: 15px; text-align: center; border-radius: 12px; background: #f8d7da; color: #721c24; margin: 10px auto;">Error: ${error.message}</div>`;
    }
}

export default getURLPreview;

