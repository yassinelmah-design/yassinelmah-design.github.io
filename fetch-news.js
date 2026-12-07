const fs = require('fs');

async function updateNews() {
  const res = await fetch('https://www.rfi.fr/fr/monde/rss');
  const xml = await res.text();

  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 5);

  const news = items.map((match) => {
    const block = match[1];
    const title = (block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] ||
                   block.match(/<title>(.*?)<\/title>/)?.[1] || '').trim();
    const url = (block.match(/<link>(.*?)<\/link>/)?.[1] || '').trim();
    const pubDate = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1];

    const date = pubDate ? new Date(pubDate) : new Date();
    const time = date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris'
    });

    return {
      time,
      title,
      url,
      source: 'Monde, RFI'
    };
  });

  fs.writeFileSync('news.json', JSON.stringify(news, null, 2), 'utf-8');
  console.log('news.json mis à jour avec', news.length, 'articles.');
}

updateNews();
