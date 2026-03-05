/**
 * Auth onCreate trigger
 *
 * SECURITY: Fires when a new user signs up (Google or Anonymous).
 * Creates a Firestore user document with safe defaults.
 * - Role defaults to 'user' (never admin)
 * - subscription_status defaults to 'free'
 * - banned_flag defaults to false
 * Only stores Firebase UID — never raw OAuth tokens.
 */

import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const db = getFirestore();

/* ── Color + Drink name generator for guest users ── */
const COLORS = [
  'Alabaster', 'Almond', 'Amber', 'Amethyst', 'Antique', 'Apricot', 'Aqua', 'Aquamarine',
  'Ash', 'Azure', 'Beige', 'Berry', 'Black', 'Blossom', 'Blush', 'Bone',
  'Brass', 'Bronze', 'Brown', 'Burgundy', 'Buttercream', 'Camel', 'Canary', 'Caramel',
  'Cardinal', 'Carmine', 'Champagne', 'Charcoal', 'Cherry', 'Chestnut', 'Chocolate', 'Cinnamon',
  'Citrine', 'Claret', 'Clay', 'Cobalt', 'Coffee', 'Copper', 'Coral', 'Cornflower',
  'Cream', 'Crimson', 'Denim', 'Ebony', 'Emerald', 'Fawn', 'Fern', 'Flax',
  'Forest', 'Frost', 'Fuchsia', 'Garnet', 'Ginger', 'Gold', 'Goldenrod', 'Granite',
  'Graphite', 'Gray', 'Green', 'Harbor', 'Hazel', 'Heather', 'Honey', 'Ice',
  'Indigo', 'Ink', 'Ivory', 'Jade', 'Jasper', 'Jet', 'Juniper', 'Khaki',
  'Lavender', 'Lemon', 'Lilac', 'Lime', 'Linen', 'Mahogany', 'Marigold', 'Maroon',
  'Mauve', 'Midnight', 'Mint', 'Mocha', 'Mulberry', 'Mustard', 'Navy', 'Nickel',
  'Ochre', 'Olive', 'Onyx', 'Opal', 'Orchid', 'Pearl', 'Peach', 'Periwinkle',
  'Pewter', 'Pink', 'Platinum', 'Plum', 'Porcelain', 'Primrose', 'Quartz', 'Raven',
  'Red', 'Rose', 'Rosewood', 'Ruby', 'Russet', 'Saffron', 'Sage', 'Sand',
  'Sapphire', 'Scarlet', 'Seafoam', 'Sepia', 'Shadow', 'Silver', 'Slate', 'Smoke',
  'Snow', 'Stone', 'Straw', 'Sunset', 'Tan', 'Taupe', 'Teal', 'Terracotta',
  'Thistle', 'Topaz', 'Turquoise', 'Ultramarine', 'Umber', 'Vanilla', 'Vermilion', 'Violet',
  'Walnut', 'White', 'Wine', 'Wisteria', 'Zaffre', 'Alizarin', 'Arctic', 'Aureolin',
  'Azuremist', 'Bittersweet', 'Blue', 'Bluestone', 'Boysenberry', 'Brindle', 'Buff', 'Burlap',
  'Cadet', 'Calico', 'Celadon', 'Cerise', 'Cerulean', 'Champagnepink', 'Chartreuse', 'Cocoa',
  'Coolgray', 'Cornsilk', 'Cranberry', 'Daffodil', 'Dahlia', 'Denimblue', 'Desert', 'Driftwood',
  'Dune', 'Dust', 'Eggshell', 'Evergreen', 'Flint', 'Fog', 'Gainsboro', 'Glacier',
  'Grape', 'Harlequin', 'Hickory', 'Honeydew', 'Iris', 'Ivorycream', 'Keppel', 'Lagoon'
];

const DRINKS = [
  'Americano', 'Arabica', 'Assam', 'Barley', 'Boba', 'Bourbon', 'Brandy', 'Cappuccino',
  'Carajillo', 'Ceylon', 'Chai', 'Cider', 'Coldbrew', 'Cortado', 'Daiquiri', 'Darjeeling',
  'Decaf', 'Drip', 'Eggnog', 'Elixir', 'Espresso', 'Flatwhite', 'Frappe', 'Gingerale',
  'Herbal', 'Horchata', 'Infusion', 'Irish', 'Jasmine', 'Julep', 'Kombucha', 'Latte',
  'Lemonade', 'Lungo', 'Macchiato', 'Madeira', 'Matcha', 'Mazagran', 'Mead', 'Milkshake',
  'Mimosa', 'Mocha', 'Negroni', 'Oolong', 'Orangeade', 'Paloma', 'Pinot', 'Pisco',
  'Porter', 'Prosecco', 'Puerrh', 'Ristretto', 'Rootbeer', 'Sake', 'Sangria',
  'Sazerac', 'Shandy', 'Smoothie', 'Soda', 'Spritz', 'Stout', 'Syrah',
  'Tisane', 'Toddy', 'Tonic', 'Turmeric', 'Vanilla', 'Vermouth', 'Whiskey',
  'Yerba', 'Yunnan', 'Zinfandel', 'Affogato', 'Cascara', 'Kefir', 'Kvass',
  'Shrub', 'Switchel', 'Cola', 'Chocolatte', 'Icedtea', 'Greentea',
  'Blacktea', 'Whitetea', 'Oatmilk', 'Almondmilk', 'Soymilk', 'Coconutmilk',
  'Buttermilk', 'Sparkling', 'Punch', 'Refresher', 'Slushie', 'Fizz'
];

export function generateGuestName(uid) {
  // Deterministic pick based on UID so the same user always gets the same name
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = ((hash << 5) - hash + uid.charCodeAt(i)) | 0;
  }
  const colorIdx = Math.abs(hash) % COLORS.length;
  const drinkIdx = Math.abs(hash >> 8) % DRINKS.length;
  return `${COLORS[colorIdx]}${DRINKS[drinkIdx]}`;
}

/**
 * Ensure a Firestore user profile exists for the authenticated user.
 * Called from the frontend after sign-in. Skips if the doc already exists
 * so it's safe to call on every auth state change.
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 */
export async function handleEnsureProfile(request) {
  const { uid, token } = request.auth || {};
  if (!uid) {
    throw new Error('Not authenticated');
  }

  const docRef = db.collection('users').doc(uid);
  const existing = await docRef.get();

  if (existing.exists) {
    const data = existing.data();
    const currentProvider = token?.firebase?.sign_in_provider;
    const updates = { last_login: FieldValue.serverTimestamp() };

    // Handle account upgrade: anonymous → Google/Twitter
    // When a guest upgrades, the UID stays the same but the provider changes.
    // Update the profile with the real account info.
    if (data.is_anonymous === true && currentProvider && currentProvider !== 'anonymous') {
      updates.is_anonymous = false;
      if (token?.email) updates.email = token.email;

      // Use the Google/Twitter display name if the user hasn't set a custom username
      if (!data.display_name_set && token?.name) {
        updates.display_name = token.name;
        updates.display_name_lower = token.name.toLowerCase();
      }

      console.log(`[Auth] Upgraded anonymous account ${uid} to ${currentProvider}`);
    }
    // Migrate legacy GUEST_ display names to Color+Drink format
    else if (data.display_name && /^GUEST_/i.test(data.display_name)) {
      const newName = generateGuestName(uid);
      updates.display_name = newName;
      updates.display_name_lower = newName.toLowerCase();
      console.log(`[Auth] Migrated GUEST_ name to ${newName} for ${uid}`);
    }

    await docRef.update(updates);
    return { created: false };
  }

  const displayName = token?.name || null;
  const email = token?.email || null;
  const isAnonymous = token?.firebase?.sign_in_provider === 'anonymous';
  const safeName = displayName || (isAnonymous ? generateGuestName(uid) : 'User');

  const userDoc = {
    display_name: safeName,
    display_name_lower: safeName.toLowerCase(),
    email: email || null,
    created_at: FieldValue.serverTimestamp(),
    last_login: FieldValue.serverTimestamp(),
    subscription_status: 'free',
    role: 'user',
    banned_flag: false,
    is_anonymous: isAnonymous,
    display_name_set: false,
    theme_preference: 'dark',
    dashboard_layout_settings: {},
    desktop_preferences: {},
  };

  await docRef.set(userDoc);
  console.log(`[Auth] Created user document for ${uid} (anonymous: ${isAnonymous})`);
  return { created: true };
}
