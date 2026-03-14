import https from 'https';
import fs from 'fs/promises';

const urls = [
  "https://krishnashailam.in/",
  "https://pavementtile.com/",
  "https://clapwow.com/",
  "https://foridotravels.com/",
  "https://gadz.uk/",
  "https://pavitradesigns.com/",
  "https://hexalbuilders.com/",
  "https://dreamkeralatravelhub.in/"
];

const fetchUrl = (url) => {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36', 'Accept': 'text/html' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
      res.on('error', () => resolve(''));
    }).on('error', (e) => resolve(''));
  });
};

const extractText = (html) => {
  if (!html) return { title: 'Unknown', desc: 'No description available' };
  
  let titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
  let title = titleMatch ? titleMatch[1].replace(/\&#8211;/g, '-').replace(/&amp;/g, '&').replace(/\|.*/, '').trim() : 'Unknown';
  
  let descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
                  html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["'][^>]*>/i) ||
                  html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["'][^>]*>/i);
  
  let desc = descMatch ? descMatch[1].trim() : '';
  
  // If no meta description, extract text from first significant <p> tag
  if (!desc) {
    let pMatch = html.match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
    if(pMatch) {
        let pTexts = pMatch.map(p => p.replace(/<[^>]+>/g, '').trim()).filter(p => p.length > 30 && !p.includes('{') && !p.includes('}'));
        if (pTexts.length > 0) {
            desc = pTexts[0].substring(0, 150) + '...';
        }
    }
  }

  // Remove random css that sometimes gets caught
  if (desc.includes('!important') || desc.includes('{')) {
      desc = "Website tailored for specific business needs.";
  }

  return { title, desc: desc || "Business website providing professional services." };
};

(async () => {
    const results = [];
    for (const url of urls) {
        try {
            const html = await fetchUrl(url);
            const data = extractText(html);
            results.push({
                url,
                title: data.title,
                desc: data.desc
            });
        } catch(e) {
             results.push({
                url,
                title: 'Unknown',
                desc: 'Business Website'
            });
        }
    }
    await fs.writeFile('scraped_data.json', JSON.stringify(results, null, 2));
    console.log("Written to scraped_data.json");
})();
