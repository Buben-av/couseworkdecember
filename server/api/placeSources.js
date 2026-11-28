const WIKI = 'https://ru.wikipedia.org/w/api.php';
const DATA = 'https://www.wikidata.org/w/api.php';
const VOYAGE = 'https://ru.wikivoyage.org/w/api.php';
const { load } = require('cheerio/slim');
const userAgent = 'TravelBy/1.0 (Belarus tourism coursework; interactive place lookup)';

function key(name) {
  return String(name || '').normalize('NFC').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

async function wikiRequest(base, params) {
  const url = new URL(base);
  url.search = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  const response = await fetch(url, { headers: { 'User-Agent': userAgent }, signal: AbortSignal.timeout(6500) });
  if (!response.ok) throw new Error('Wikimedia HTTP ' + response.status);
  const json = await response.json();
  if (json.error) throw new Error('Wikimedia ' + json.error.code);
  return json;
}

async function articles(selector) {
  const json = await wikiRequest(WIKI, { action: 'query', redirects: '1',
    prop: 'coordinates|pageprops|pageimages|extracts|info', inprop: 'url', colimit: 'max', coprimary: 'primary',
    pithumbsize: '640', piprop: 'thumbnail|name', pilicense: 'free', pilimit: 'max',
    exintro: '1', explaintext: '1', exchars: '520', exlimit: 'max', ...selector });
  const aliases = [...(json.query?.normalized || []), ...(json.query?.redirects || [])];
  return (json.query?.pages || []).map(page => ({
    ...page, aliases: aliases.filter(a => a.to === page.title).map(a => a.from),
  })).filter(p => !p.missing && !Object.prototype.hasOwnProperty.call(p.pageprops || {}, 'disambiguation')
    && p.pageprops?.wikibase_item && p.coordinates?.length).sort((a, b) => (a.index || 0) - (b.index || 0));
}

async function inBelarus(pages) {
  if (!pages.length) return [];
  const ids = [...new Set(pages.map(p => p.pageprops.wikibase_item))];
  const json = await wikiRequest(DATA, { action: 'wbgetentities', ids: ids.join('|'), props: 'claims' });
  return pages.flatMap(page => {
    const claims = json.entities?.[page.pageprops.wikibase_item]?.claims;
    if (!claims?.P17?.some(s => s.rank !== 'deprecated' && s.mainsnak?.datavalue?.value?.id === 'Q184')) return [];
    const image = claims.P18?.find(s => s.rank !== 'deprecated')?.mainsnak?.datavalue?.value;
    return [{ ...page, entityPhoto: typeof image === 'string' ? image : null }];
  });
}

async function cityPlaces(city, center, category, query) {
  if (!city || !center || !['gastro', 'active'].includes(category)) return [];
  const data = await wikiRequest(VOYAGE, { action: 'parse', page: city, redirects: '1', prop: 'text', disableeditsection: '1' });
  const html = data.parse?.text;
  if (!html) return [];
  const $ = load(html);
  const groups = category === 'gastro' ? '.vcard[data-group=eat],.vcard[data-group=drink]' : '.vcard[data-group=do]';
  const wantsCafe = /кафе|кофейн|caf[eé]/i.test(query);
  const central = /центр|central/i.test(query);
  const locations = [];
  $(groups).each((_, el) => {
    const card = $(el);
    const tag = card.find('[id]').first().attr('id');
    const name = card.find('.listing-name').first().text().trim() || tag?.replace(/_/g, ' ');
    const map = card.find('[data-lat][data-lon]').first();
    const latitude = Number.parseFloat(map.attr('data-lat')), longitude = Number.parseFloat(map.attr('data-lon'));
    if (!name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const description = card.find('.listing-content').first().text().trim();
    if (wantsCafe && !/кафе|кофе|caf[eé]/i.test(name + ' ' + description)) return;
    const distance = Math.hypot((latitude - center.lat) * 111, (longitude - center.lon) * 111 * Math.cos(center.lat * Math.PI / 180));
    if (central && distance > 4) return;
    const sourceUrl = 'https://ru.wikivoyage.org/wiki/' + encodeURIComponent(data.parse.title) + '#' + encodeURIComponent(tag || name);
    const website = card.find('.listing-name').closest('a').attr('href');
    const photo = card.find('a.mw-file-description img').toArray().find(img =>
      Number($(img).attr('data-file-width')) > 300 && /\.jpe?g(?:[?#]|$)/i.test($(img).attr('src') || ''));
    const src = photo && $(photo).attr('src');
    const photoPage = photo && $(photo).closest('a').attr('href');
    locations.push({ id: `voy-${data.parse.pageid}-${latitude}-${longitude}`, name, city, latitude, longitude,
      category, description, distance, sourceUrl, sourceName: 'Викигид', sourceUpdated: card.find('.listing-lastedit').text().trim(),
      website: /^https?:\/\//.test(website || '') ? website : undefined,
      imageUrl: src ? new URL(src, VOYAGE).href : null, imageCreditUrl: photoPage ? new URL(photoPage, VOYAGE).href : null });
  });
  return locations.sort((a, b) => a.distance - b.distance);
}

function fromArticle(page, category) {
  const file = page.pageimage || '';
  const imageUrl = /\.(jpe?g|webp|png)$/i.test(file) && !/(coat.of.arms|flag.of|герб|флаг)/i.test(file)
    ? page.thumbnail?.source : null;
  return { id: 'wiki-' + page.pageprops.wikibase_item, name: page.title,
    description: page.extract || '', category, latitude: page.coordinates[0].lat, longitude: page.coordinates[0].lon,
    imageUrl: imageUrl || null, photoFile: imageUrl ? file : page.entityPhoto,
    imageCreditUrl: imageUrl ? 'https://ru.wikipedia.org/wiki/' + encodeURIComponent('Файл:' + file) : null,
    sourceName: 'Википедия', sourceUrl: page.fullurl };
}

async function attachPhotoCredits(places) {
  const files = [...new Set(places.map(p => p.photoFile).filter(Boolean))];
  if (!files.length) return;
  const json = await wikiRequest(WIKI, { action: 'query', titles: files.map(f => 'Файл:' + f).join('|'),
    prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '640', iiextmetadatafilter: 'Artist|LicenseShortName' });
  const pages = json.query?.pages || [];
  for (const place of places) {
    if (!place.photoFile) continue;
    const file = pages.find(page => key(page.title.replace(/^[^:]+:/, '')) === key(place.photoFile));
    const info = file?.imageinfo?.[0];
    if (!info?.thumburl || !info.descriptionurl) continue;
    place.imageUrl = info.thumburl;
    place.imageCreditUrl = info.descriptionurl;
    const artist = info.extmetadata?.Artist?.value;
    place.imageCredit = [artist && load(artist).text().trim().slice(0, 120), info.extmetadata?.LicenseShortName?.value]
      .filter(Boolean).join(' · ');
  }
}

async function lookupPlaces({ titles, term, city, category, query = term, namedOnly = false }) {
  let incomplete = false;
  const recover = error => {
    incomplete = true;
    console.warn('[places] Source unavailable:', error.message);
    return [];
  };
  const exactNames = [...new Set([...titles, city].filter(Boolean))];
  const [exact, found] = await Promise.all([
    exactNames.length ? articles({ titles: exactNames.join('|') }).catch(recover) : [],
    term ? articles({ generator: 'search', gsrnamespace: '0', gsrlimit: '8', gsrsearch: term }).catch(recover) : [],
  ]);
  const unique = [...exact, ...found.filter(p => !exact.some(e => e.pageid === p.pageid))];
  const valid = await inBelarus(unique).catch(recover);
  const cityPage = city && valid.find(p => key(p.title) === key(city));
  const center = cityPage?.coordinates?.[0];
  const named = new Map(titles.map((name, i) => [key(name), i]));
  const selected = valid.filter(p => {
    if (city && key(p.title) === key(city) && !named.has(key(p.title))) return false;
    if (namedOnly && ![p.title, ...p.aliases].some(name => named.has(key(name)) || key(name) === key(term))) return false;
    if (city && !center && !named.has(key(p.title)) && !key(p.title + ' ' + p.extract).includes(key(city))) return false;
    if (category === 'gastro' && !named.has(key(p.title)) && !/кафе|кофейн|ресторан/i.test(p.title)) return false;
    if (center && (Math.abs(p.coordinates[0].lat - center.lat) > 0.22 ||
      Math.abs(p.coordinates[0].lon - center.lon) > 0.36)) return false;
    return true;
  }).sort((a,b) => (named.get(key(a.title)) ?? 99) - (named.get(key(b.title)) ?? 99));
  const places = selected.map(p => fromArticle(p, category || ''));
  const local = namedOnly ? [] : await cityPlaces(cityPage?.title, center, category, query).catch(recover);
  const points = category === 'gastro' || category === 'active' ? [...local, ...places] : [...places, ...local];
  await attachPhotoCredits(points.slice(0, 12)).catch(error => console.warn('[places] Photo credits:', error.message));
  return { points: points.map(({ photoFile, distance, ...place }) => place), incomplete };
}

module.exports = { lookupPlaces, key };
