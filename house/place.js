// The six places outside her glass. One record each holds everything a place needs: what she says, how the light falls on her, the mist, the air.
//   mist: colour, amount, height in the picture · f: brightness, contrast, saturation · rim: light from the glass, along her edges · side: the room's light on her, from: which side it comes from (1 the right of the picture, -1 the left, 0 both)
const PLACE = {
  spring: { name: 'Spring', says: 'Spring, then.', mist: [.96, .97, .93, .05, .47], f: [0.95, 1.05, 0.98], tint: [255, 247, 242], rim: [255, 230, 206], power: .8, side: [255, 244, 236, .05], from: 0, air: { art: 'petal', far: 34, near: 5, fall: 26, drift: 34, size: [4, 9] } },
  summer: { name: 'Summer', says: 'Long evenings.', mist: [1, .80, .52, .04, .46], f: [0.93, 1.05, 1], tint: [255, 225, 195], rim: [255, 204, 132], power: .95, side: [255, 178, 92, .13], from: -1, air: { art: 'dust', soft: true, far: 0, near: 60, fall: -5, drift: 9, size: [1.2, 3] } },
  autumn: { name: 'Autumn', says: 'I’ll light the candles.', mist: [.80, .72, .66, .14, .46], f: [0.92, 1.05, 0.98], tint: [255, 229, 207], rim: [255, 206, 160], power: .72, side: [255, 160, 84, .11], from: 1, air: { art: 'leaf', far: 24, near: 5, fall: 40, drift: 46, size: [6, 13] } },
  winter: { name: 'Winter', says: 'Let it snow.', mist: [.78, .82, .88, .08, .46], f: [0.93, 1.05, 0.94], tint: [228, 238, 255], rim: [206, 224, 255], power: .74, side: [255, 158, 82, .09], from: 1, air: { art: 'snow', far: 330, near: 12, fall: 46, drift: 14, size: [1.4, 4.6] } },
  keep: { name: 'The keep', says: 'Mind the tide. It comes in quickly.', mist: [.36, .45, .60, .10, .53], f: [0.91, 1.05, 0.94], tint: [224, 235, 255], rim: [190, 212, 255], power: .85, side: [255, 156, 80, .10], from: 1, air: { art: 'dust', soft: true, far: 0, near: 22, fall: -9, drift: 12, size: [1, 2.4] } },
  city: { name: 'The city', says: 'The whole city, still at work.', mist: [.42, .40, .42, .05, .53], f: [0.93, 1.05, 0.96], tint: [246, 246, 252], rim: [196, 212, 240], power: .66, side: [255, 182, 112, .12], from: 1, air: { art: 'dust', soft: true, far: 0, near: 14, fall: -4, drift: 7, size: [1, 2.2] } },
}
/** A room or a view, at a size: -s, none, -l, -xl; a phone takes -p or -t, only the part it shows (from where, how wide, in the stage's pixels), sharp. */
const PHONE = { '-p': [688, 552], '-t': [486, 956] }, FRESH = { city: 3 }
// A phone of three times the density gets the same part finer (-p3, -t3), where the original has more to show and one can see it there: FINE.
// (not on data saver or a slow line; asked once, so that nothing is fetched twice. 1.2: a browser that has loaded nothing yet guesses 1.45 or more for any line)
const FINE = { view: ['spring', 'summer', 'autumn', 'winter', 'keep', 'city'], house: [] }
const DENSE = ((l) => !(l.saveData || /[23]g/.test(l.effectiveType ?? '') || l.downlink < 1.2))(navigator.connection ?? {}), dense = () => DENSE && devicePixelRatio > 2.3
const fine = (kind, place, size) => (size in PHONE && FINE[kind]?.includes(place) && dense() ? size + '3' : size)
const picture = (kind, place, size = '') => `house/rooms/${kind}-${place}${fine(kind, place, size)}.webp${FRESH[place] ? '?v=' + FRESH[place] : ''}`
const placeIn = (t) => /spring|blossom/i.test(t) ? 'spring' : /summer/i.test(t) ? 'summer' : /autumn|\bfall\b/i.test(t) ? 'autumn' : /winter|snow/i.test(t) ? 'winter' : /castle|\bkeep\b|moon/i.test(t) && !/keep it/i.test(t) ? 'keep' : /\bcity\b|skyline/i.test(t) ? 'city' : null
