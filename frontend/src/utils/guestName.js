/**
 * Color + Drink name generator for anonymous/guest users.
 * Deterministic: same UID always produces the same name.
 * Mirrors the identical function in functions/src/auth/onCreate.js.
 */

const COLORS = [
  'Alabaster','Almond','Amber','Amethyst','Antique','Apricot','Aqua','Aquamarine',
  'Ash','Azure','Beige','Berry','Black','Blossom','Blush','Bone',
  'Brass','Bronze','Brown','Burgundy','Buttercream','Camel','Canary','Caramel',
  'Cardinal','Carmine','Champagne','Charcoal','Cherry','Chestnut','Chocolate','Cinnamon',
  'Citrine','Claret','Clay','Cobalt','Coffee','Copper','Coral','Cornflower',
  'Cream','Crimson','Denim','Ebony','Emerald','Fawn','Fern','Flax',
  'Forest','Frost','Fuchsia','Garnet','Ginger','Gold','Goldenrod','Granite',
  'Graphite','Gray','Green','Harbor','Hazel','Heather','Honey','Ice',
  'Indigo','Ink','Ivory','Jade','Jasper','Jet','Juniper','Khaki',
  'Lavender','Lemon','Lilac','Lime','Linen','Mahogany','Marigold','Maroon',
  'Mauve','Midnight','Mint','Mocha','Mulberry','Mustard','Navy','Nickel',
  'Ochre','Olive','Onyx','Opal','Orchid','Pearl','Peach','Periwinkle',
  'Pewter','Pink','Platinum','Plum','Porcelain','Primrose','Quartz','Raven',
  'Red','Rose','Rosewood','Ruby','Russet','Saffron','Sage','Sand',
  'Sapphire','Scarlet','Seafoam','Sepia','Shadow','Silver','Slate','Smoke',
  'Snow','Stone','Straw','Sunset','Tan','Taupe','Teal','Terracotta',
  'Thistle','Topaz','Turquoise','Ultramarine','Umber','Vanilla','Vermilion','Violet',
  'Walnut','White','Wine','Wisteria','Zaffre','Alizarin','Arctic','Aureolin',
  'Azuremist','Bittersweet','Blue','Bluestone','Boysenberry','Brindle','Buff','Burlap',
  'Cadet','Calico','Celadon','Cerise','Cerulean','Champagnepink','Chartreuse','Cocoa',
  'Coolgray','Cornsilk','Cranberry','Daffodil','Dahlia','Denimblue','Desert','Driftwood',
  'Dune','Dust','Eggshell','Evergreen','Flint','Fog','Gainsboro','Glacier',
  'Grape','Harlequin','Hickory','Honeydew','Iris','Ivorycream','Keppel','Lagoon',
];

const DRINKS = [
  'Americano','Arabica','Assam','Barley','Boba','Bourbon','Brandy','Cappuccino',
  'Carajillo','Ceylon','Chai','Cider','Coldbrew','Cortado','Daiquiri','Darjeeling',
  'Decaf','Drip','Eggnog','Elixir','Espresso','Flatwhite','Frappe','Gingerale',
  'Herbal','Horchata','Infusion','Irish','Jasmine','Julep','Kombucha','Latte',
  'Lemonade','Lungo','Macchiato','Madeira','Matcha','Mazagran','Mead','Milkshake',
  'Mimosa','Mocha','Negroni','Oolong','Orangeade','Paloma','Pinot','Pisco',
  'Porter','Prosecco','Puerrh','Ristretto','Rootbeer','Sake','Sangria',
  'Sazerac','Shandy','Smoothie','Soda','Spritz','Stout','Syrah',
  'Tisane','Toddy','Tonic','Turmeric','Vanilla','Vermouth','Whiskey',
  'Yerba','Yunnan','Zinfandel','Affogato','Cascara','Kefir','Kvass',
  'Shrub','Switchel','Cola','Chocolatte','Icedtea','Greentea',
  'Blacktea','Whitetea','Oatmilk','Almondmilk','Soymilk','Coconutmilk',
  'Buttermilk','Sparkling','Punch','Refresher','Slushie','Fizz',
];

export function generateGuestName(uid) {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = ((hash << 5) - hash + uid.charCodeAt(i)) | 0;
  }
  return `${COLORS[Math.abs(hash) % COLORS.length]}${DRINKS[Math.abs(hash >> 8) % DRINKS.length]}`;
}

/** Returns true if the name looks like a legacy GUEST_ format */
export function isLegacyGuestName(name) {
  return typeof name === 'string' && /^GUEST_/i.test(name);
}

/**
 * Resolve a display name: if it's a legacy GUEST_ name, regenerate from sender_id.
 * Otherwise return the name as-is.
 */
export function resolveDisplayName(senderDisplayName, senderId) {
  if (isLegacyGuestName(senderDisplayName) && senderId) {
    return generateGuestName(senderId);
  }
  return senderDisplayName;
}
