/**
 * DEVELOPMENT-ONLY seed data for the mock service layer.
 * Shape mirrors what the menu API is expected to return (see services/README.md).
 * Prices and copy are placeholders until the restaurant's live menu is connected.
 */
const img = (slug) => `assets/img/menu/${slug}.jpg`;
// Serving choice offered in the Customisation sheet of some coffees: no price, so the sheet shows its picture on the right.
const hotOrCold = [{ id: "hot", name: "Hot", veg: true, icon: "hot" }, { id: "cold", name: "Cold", veg: true, icon: "cold" }];
// Milk choice for milk-based coffees (prices from the cafe, 14 Dec 2026).
const milkChoice = [{ id: "regular-milk", name: "Regular Milk", price: 0, veg: true }, { id: "oat-milk", name: "Oat Milk", price: 55, veg: true }, { id: "almond-milk", name: "Almond Milk", price: 55, veg: true }];
const tempAndMilk = [{ title: "Temperature", addOns: hotOrCold }, { title: "Milk", addOns: milkChoice }];

export const restaurant = {
  id: "lorella",
  name: "Lorella Cafe",
  shortName: "Lorella",
  logo: "assets/img/brand/lorella-logo.png",
  // Home banner slides: an image path, or { video, poster } for a video slide (muted).
  // A single video slide loops on its own. The photo slides (assets/img/hero/home-1…5.jpg) are kept on disk;
  // add their paths back here to bring the rotation back.
  // The rotating photo banner from before Christmas. To bring the latest Christmas banner back, use:
  //   heroes: [{ video: "assets/video/home-xmas-v10.mp4", poster: "assets/img/hero/home-xmas-poster-v10.jpg" }],
  // (copies and steps in _saved-banners/christmas/).
  // -v2: same photos with "Made Fresh Everyday" set a little higher (rebuilt from the Figma layers);
  // the originals (home-1…5.jpg) stay on disk.
  heroes: [1, 2, 3, 4, 5].map((n) => `assets/img/hero/home-${n}-v2.jpg`),
  searchHints: ["Pizza", "Chicken wings", "Club sandwich", "Cold coffee", "Fries"],
  promos: [
    {
      id: "padel",
      image: "assets/img/banner/padel-be-the-serve-clay.webp",
      alt: "Be the serve. Book your padel court slot now in Rs.600",
    },
  ],
  sections: [
    { id: "breakfast", title: "Hearty Breakfast", subtitle: "Top picks for you", icon: "assets/img/sec/breakfast.jpg", tag: "breakfast", style: "plain",
      // Time-of-day header and dishes (guest's local time; hours are 0-24, "to" is exclusive). The page swaps
      // them on its own when a boundary passes. `items` lists the slot's dishes in order (all of them are shown).
      timeSlots: [
        { from: 0, to: 12, title: "Comfort Breakfast", icon: "assets/img/sec/comfort-meal.jpg",
          // espresso, cappuccino, 1 signature coffee, 1 veg + 1 non-veg sandwich, cold-pressed juice
          items: ["hc-07", "hc-03", "sc-01", "sw-04", "sw-01", "cj-02"] },
        { from: 12, to: 17, title: "Filling Meals", icon: "assets/img/sec/comfort-meal.jpg",
          // lunch: 1 veg + 1 non-veg rice bowl, 2 veg + 2 non-veg starters, 2 veg + 2 non-veg pizzas,
          // 2 desserts, 3 coffees (coffee / signature / blend), 1 burger
          items: ["rb-05", "rb-09", "st-11", "st-05", "st-01", "st-03", "pz-03", "pz-11", "pz-01", "pz-04",
            "ds-01", "ds-06", "hc-04", "sc-02", "bl-03", "bg-04"] },
        { from: 17, to: 19, title: "Snack Time", icon: "assets/img/sec/snack-time.jpg",
          // chicken + paneer popcorn, peri peri fries, cheese-loaded fries, BBQ wings, 2 burgers, 2 pizzas
          items: ["st-01", "st-12", "st-07", "st-05", "st-04", "bg-04", "bg-03", "pz-04", "pz-03"] },
        { from: 19, to: 24, title: "Wholesome Dinner", icon: "assets/img/sec/wholesome-dinner.jpg",
          // 1 veg + 1 non-veg pizza and rice bowl, 2 veg + 2 non-veg starters, 1 veg + 1 non-veg burger,
          // 3 desserts, 4 coffees (blend, cold, hot, signature)
          items: ["pz-03", "pz-04", "rb-05", "rb-09", "st-11", "st-12", "st-02", "st-08", "bg-03", "bg-02",
            "ds-04", "ds-05", "ds-01", "bl-04", "bl-03", "hc-03", "sc-01"] },
      ] },
    { id: "promo", type: "promo", promoId: "padel" },
    { id: "bestsellers", title: "Best Sellers", badge: "Bestseller", style: "flourish", icon: "assets/img/sec/bestsellers.png", bg: "cream-deep", animated: true },
    { id: "chefs-special", title: "Chef’s Special", badge: "Chef's Special", style: "flourish", icon: "assets/img/sec/chefs-special.png", bg: "cream-deep", animated: true },
  ],
  footerBanner: "assets/img/banner/footer-sandwiches.jpg",
};

export const categories = [
  { id: "pizza-pasta", compactFilter: true, name: "Pizza & Pasta", icon: "assets/img/cat/pizza-pasta.jpg", tagline: "Twirl it . Slice it . Savour it", hero: "assets/img/hero/cat-pizza-pasta-banner-v3.jpg", heroHasTitle: true, heroDome: true, heroAspect: "900 / 579", cardCustomization: true, footer: "assets/img/banner/footer-pizza-pasta.jpg",
    subcategories: [
      // Add-ons shown in the Customisation sheet for every dish in the section (prices from the cafe, 13 Dec 2026).
      { id: "pizza", name: "Pizza", image: "assets/img/sub/pizza-v2.png", iconHeight: 41, addOns: [
        { id: "puff-base", name: "Puff Base", price: 100, veg: true, image: "assets/img/addon/puff-base.jpg" },
        { id: "cheese", name: "Cheese", price: 50, veg: true, image: "assets/img/addon/cheese.jpg" }] },
      // Pasta: chicken add-on removed at the cafe's request (15 Dec 2026).
      { id: "pasta", name: "Pasta", image: "assets/img/sub/pasta.jpg", addOns: [
        { id: "veg", name: "Veg", price: 0, veg: true, icon: "veggies" }] }] },
  { id: "rice-bowls", compactFilter: true, name: "Rice Bowls", icon: "assets/img/cat/rice-bowls.jpg", tagline: "A bowlful of comfort", hero: "assets/img/hero/cat-rice-bowls.jpg", heroHasTitle: true, heroDome: true, footer: "assets/img/banner/footer-rice-bowls.jpg" },
  // Same banner and tab layout as Coffee (the cafe's request).
  // The Cold Pressed Juice icon is a drawn placeholder until the cafe sends a photo.
  { id: "cold-beverages", name: "Cold Beverages", icon: "assets/img/cat/cold-beverages.jpg", tagline: "Chilled and shaken", hero: "assets/img/hero/cat-coffee-v2.jpg", heroHasTitle: true, heroDome: true, heroAspect: "900 / 579", vegFilter: false, tightTabs: true, smallVegMark: true, footer: "assets/img/banner/footer-cold-beverages.jpg",
    subcategories: [{ id: "mocktails", name: "Mocktails", image: "assets/img/sub/mocktails-glass.png", iconHeight: 39 },
      { id: "cold-pressed-juice", name: "Cold Pressed Juice", image: "assets/img/sub/cold-pressed-juice.svg", iconHeight: 38 }] },
  { id: "hot-coffee", name: "Coffee", icon: "assets/img/cat/hot-coffee.jpg", tagline: "Brewed for the moment", hero: "assets/img/hero/cat-coffee-v2.jpg", heroHasTitle: true, heroDome: true, heroAspect: "900 / 579", vegFilter: false, tightTabs: true, smallVegMark: true, footer: "assets/img/banner/footer-hot-coffee.jpg",
    subcategories: [{ id: "coffee", name: "Coffee", image: "assets/img/sub/coffee-cup.png", iconHeight: 36,
        addOns: hotOrCold, addOnsTitle: "Temperature" },
      { id: "blend", name: "Blend", image: "assets/img/sub/blend-shake.png", iconHeight: 43 }, // moved from Cold Beverages
      { id: "signature-coffee", name: "Signature Coffee", twoLine: true, image: "assets/img/sub/signature-coffee.png", iconHeight: 35 },
      { id: "matcha", name: "Matcha", image: "assets/img/sub/matcha-glass.png", iconHeight: 39 }] },
  { id: "tacos", backSoon: true, name: "Tacos", icon: "assets/img/cat/tacos.jpg", tagline: "Full of crunch, full of flavour", hero: "assets/img/hero/cat-tacos.jpg", heroHasTitle: true, heroDome: true, heroAspect: "900 / 579", footer: "assets/img/banner/footer-tacos.jpg" },
  { id: "sandwiches", compactFilter: true, name: "Sandwiches", icon: "assets/img/cat/sandwiches.jpg", tagline: "Goodness in every layer", hero: "assets/img/hero/cat-sandwiches-banner.jpg", heroHasTitle: true, heroDome: true, eggFilter: true, footer: "assets/img/banner/footer-sandwiches.jpg" },
  { id: "starters", compactFilter: true, name: "Starters", icon: "assets/img/cat/starters.jpg", tagline: "Small plates, big crunch", hero: "assets/img/hero/cat-starters.jpg", heroHasTitle: true, heroDome: true, heroAspect: "900 / 579", footer: "assets/img/banner/footer-starters.jpg" },
  { id: "burgers", compactFilter: true, name: "Burgers", icon: "assets/img/cat/burgers.jpg", tagline: "Stacked with flavour", hero: "assets/img/hero/cat-burgers.jpg", heroHasTitle: true, heroDome: true, heroAspect: "900 / 579", footer: "assets/img/banner/footer-burgers.jpg" },
  { id: "desserts", noHero: true, nonVegFilter: false, cardBadges: false, smallVegMark: true, name: "Desserts", icon: "assets/img/cat/desserts.jpg", tagline: "End on a sweet note", eggFilter: true, footer: "assets/img/banner/footer-desserts.jpg" },
  { id: "bagels", backSoon: true, noHero: true, name: "Bagels", icon: "assets/img/cat/bagels.jpg", tagline: "Baked fresh, every day", footer: "assets/img/banner/footer-tacos.jpg" },
];

const d = (servingSize, temperature, allergens, nutrition) => ({ servingSize, temperature, allergens, nutrition });

export const items = [
  // Starters
  { id: "st-01", categoryId: "starters", name: "Chicken Popcorn", price: 319, veg: false, serves: 1, badge: "Bestseller", image: img("crispy-bites-orange-dip"), description: "Bite-sized crispy fried chicken with dip", longDescription: "Bite-sized crispy fried chicken with dip.", details: d(null, "Served hot", null, null), keywords: ["chicken", "popcorn", "popcorn chicken", "fried", "dip"] },
  { id: "st-02", categoryId: "starters", name: "Beer Batter Prawns", price: 429, veg: false, serves: 1, badge: "Chef's Special", image: img("crispy-shrimp-aioli"), description: "Juicy prawns fried in light bubbly batter", longDescription: "Juicy prawns fried in light bubbly batter.", details: d(null, "Served hot", null, null), keywords: ["prawns", "prawn", "shrimp", "beer batter", "fried", "seafood"] },
  { id: "st-03", categoryId: "starters", name: "Chicken Wings with Harissa Sauce", price: 349, veg: false, serves: 2, badge: "Bestseller", image: img("spicy-glazed-wings"), description: "Sticky chilli glaze, sesame and scallion", longDescription: "Chicken wings tossed in a sticky, slow-burn chilli glaze and finished with toasted sesame and spring onion.", details: d("6 pcs", "Served hot", "Sesame, Soy", "Protein 28 g"), keywords: ["harissa", "chicken wings", "wings", "chicken", "spicy"] },
  { id: "st-04", categoryId: "starters", name: "Chicken Wings with BBQ Sauce", price: 349, veg: false, serves: 2, image: img("sesame-chicken-wings"), description: "Honey-soy glaze with scallions", longDescription: "Wings glazed in honey, soy and garlic, scattered with sesame and fresh scallions.", details: d("6 pcs", "Served hot", "Sesame, Soy", "Protein 27 g"), keywords: ["wings", "chicken", "chicken wings", "bbq", "barbecue", "honey"] },
  { id: "st-05", categoryId: "starters", name: "French Fries Cheese Loaded", price: 279, veg: true, serves: 2, badge: "Chef's Special", image: img("loaded-saucy-fries"), description: "", longDescription: "", details: d(null, "Served hot", null, null), keywords: ["fries", "french fries", "cheese", "loaded fries", "cheese fries"] },
  { id: "st-06", categoryId: "starters", name: "French Fries", price: 229, veg: true, serves: 1, image: img("seasoned-fries"), description: "Paprika salt with a creamy garlic dip", longDescription: "Golden fries tossed in smoked paprika salt, served with a cool creamy garlic dip.", details: d("200g", "Served hot", "Dairy", "Carbs 42 g"), keywords: ["fries", "potato"] },
  { id: "st-07", categoryId: "starters", name: "Peri Peri French Fries", price: 229, veg: true, serves: 1, image: img("golden-fries"), description: "", longDescription: "", details: d(null, "Served hot", null, null), keywords: ["fries", "french fries", "peri peri", "peri peri fries", "chips", "potato"] },
  { id: "st-08", categoryId: "starters", name: "Fish Fingers", price: 389, veg: false, serves: 1, image: img("fish-fingers"), description: "Crusted fish fillet served with fries & tartar sauce", longDescription: "Crusted fish fillet served with fries & tartar sauce.", details: d(null, "Served hot", null, null), keywords: ["fish", "fish fingers", "seafood", "fried", "tartar", "fries"] },
  { id: "st-09", categoryId: "starters", name: "Buttermilk Fried Chicken", price: 349, veg: false, serves: 1, image: img("chicken-fritters-salad"), description: "Crispy fried chicken breast, pickles & slaw", longDescription: "Crispy fried chicken breast, pickles & slaw.", details: d(null, "Served hot", null, null), keywords: ["chicken", "buttermilk", "fried chicken", "pickles", "slaw"] },
  { id: "st-10", categoryId: "starters", name: "Pachimirchi Coriander Chicken", price: 349, veg: false, serves: 2, image: img("herb-chicken-cashews"), description: "Spicy green chili & fresh coriander toss", longDescription: "Spicy green chili & fresh coriander toss.", details: d(null, "Served hot", null, null), keywords: ["chicken", "pachimirchi", "green chilli", "green chili", "coriander", "spicy"] },
  { id: "st-11", categoryId: "starters", name: "Garlic Bread", price: 219, veg: true, serves: 1, badge: "Bestseller", image: img("cheesy-garlic-toast"), description: "Toasted baguette rubbed with roasted garlic herb butter", longDescription: "Toasted baguette rubbed with roasted garlic herb butter.", details: d(null, "Served hot", null, null), keywords: ["garlic bread", "garlic", "bread", "baguette", "toast"] },
  { id: "st-12", categoryId: "starters", name: "Paneer Popcorn", price: 289, veg: true, serves: 1, image: img("spiced-golden-bites"), description: "", longDescription: "", details: d(null, "Served hot", null, null), keywords: ["paneer", "popcorn", "paneer popcorn", "bites", "fried"] },
  { id: "st-13", categoryId: "starters", name: "Baby Corn (Fried)", price: 289, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "Golden crisp tender baby corn with rustic spice blend", longDescription: "Golden crisp tender baby corn with rustic spice blend.", details: d(null, "Served hot", null, null), keywords: ["baby corn", "corn", "fried", "crispy"] },

  // Sandwiches
  { id: "sw-01", categoryId: "sandwiches", name: "Chicken Club Sandwich", price: 349, veg: false, serves: 1, badge: "Bestseller", image: img("club-sandwich"), description: "Chicken, egg, lettuce and tomato", longDescription: "Triple-decker of grilled chicken, egg, lettuce, tomato and our house mayo on toasted white bread.", details: d("300g", "Served warm", "Gluten, Egg", "Protein 26 g"), keywords: ["club", "chicken club", "sandwich", "chicken"], tags: ["breakfast"] },
  { id: "sw-02", categoryId: "sandwiches", name: "Egg Sando", price: 289, veg: false, egg: true, serves: 1, image: img("egg-sandwich-fries"), description: "Fried egg, herb mayo, side of fries", longDescription: "Two fried eggs, herb mayo and cheese on toasted bread, served with a side of fries.", details: d("320g", "Served warm", "Gluten, Egg, Dairy", "Protein 19 g"), keywords: ["egg", "sando", "sandwich"], tags: ["breakfast"] },
  { id: "sw-03", categoryId: "sandwiches", name: "Mexican Chicken Sandwich", price: 349, veg: false, serves: 1, badge: "Bestseller", image: img("ciabatta-sandwich"), description: "Spiced chicken with a fresh salad", longDescription: "Toasted bread packed with spiced chicken, peppers and cheese, served with a dressed salad.", details: d("280g", "Served warm", "Gluten, Dairy", "Protein 24 g"), keywords: ["mexican", "chicken", "spicy"], tags: ["breakfast"] },
  { id: "sw-04", categoryId: "sandwiches", name: "Veg Club Sandwich", price: 319, veg: true, serves: 1, image: img("herb-sandwich"), description: "Cucumber, tomato, carrot and lettuce", longDescription: "Layers of cucumber, tomato, carrot, onion and lettuce with mayo on soft white bread.", details: d("240g", "Served cold", "Gluten, Dairy", "Protein 7 g"), keywords: ["veg club", "veg sandwich", "club"], tags: ["breakfast"] },
  { id: "sw-07", categoryId: "sandwiches", name: "Chicken Curry Sandwich", price: 349, veg: false, serves: 1, image: img("photo-coming-soon-dome2"), description: "Chicken curry filling in toasted bread", longDescription: "A toasted sandwich filled with chicken curry.", details: d(null, "Served hot", "Gluten", null), keywords: ["chicken", "curry", "sandwich"] },

  // Pizza & Pasta
  { id: "pz-01", categoryId: "pizza-pasta", subcategoryId: "pizza", name: "Farm Fresh Pizza", price: 399, veg: false, serves: 2, image: img("lorella-pizza"), description: "Chicken, olives, peppers, mozzarella", longDescription: "Our signature thin crust with smoked chicken, black olives, peppers and fior di latte.", details: d("10 inch", "Served hot", "Gluten, Dairy", "Protein 32 g"), keywords: ["pizza", "chicken"] },
  { id: "pz-03", categoryId: "pizza-pasta", subcategoryId: "pizza", name: "Paneer Makhani Pizza", price: 399, veg: true, serves: 2, image: img("paneer-pizza"), description: "Tandoori paneer, onion, capsicum", longDescription: "Tandoori-marinated paneer, red onion and capsicum on a mozzarella base with mint drizzle.", details: d("10 inch", "Served hot", "Gluten, Dairy", "Protein 26 g"), keywords: ["pizza", "paneer"] },
  { id: "pz-04", categoryId: "pizza-pasta", subcategoryId: "pizza", name: "Chicken Pizza", price: 499, veg: false, serves: 2, image: img("chicken-pizza"), description: "Peri-peri chicken and jalapeños", longDescription: "Peri-peri chicken, jalapeños and caramelised onion on a smoky tomato base.", details: d("10 inch", "Served hot", "Gluten, Dairy", "Protein 34 g"), keywords: ["pizza", "chicken", "peri peri"] },
  { id: "pz-09", categoryId: "pizza-pasta", subcategoryId: "pizza", name: "Truffle Mushroom Pizza", price: 499, veg: true, outOfStock: true, serves: 2, image: img("photo-coming-soon-dome2"), description: "Wild mushrooms drizzled with white truffle oil", longDescription: "A veg preparation of wild mushrooms drizzled with white truffle oil.", details: d(null, "Served hot", "Gluten, Dairy", null), keywords: ["truffle", "mushroom", "pizza"] },
  { id: "pz-10", categoryId: "pizza-pasta", subcategoryId: "pizza", name: "Kheema Pizza", price: 549, veg: false, serves: 2, image: img("photo-coming-soon-dome2"), description: "Spiced minced meat topping with onions & cheese", longDescription: "Spiced minced meat topping with onions and cheese.", details: d(null, "Served hot", "Gluten, Dairy", null), keywords: ["kheema", "keema", "mince", "meat", "pizza"] },
  { id: "pz-11", categoryId: "pizza-pasta", subcategoryId: "pizza", name: "Classic Margherita Pizza", price: 389, veg: true, serves: 2, image: img("photo-coming-soon-dome2"), description: "San Marzano tomato sauce, fresh mozzarella & basil", longDescription: "San Marzano tomato sauce, fresh mozzarella and basil.", details: d(null, "Served hot", "Gluten, Dairy", null), keywords: ["margherita", "tomato", "mozzarella", "basil", "pizza"] },
  { id: "pz-12", categoryId: "pizza-pasta", subcategoryId: "pizza", name: "Chicken Makhani Pizza", price: 499, veg: false, serves: 2, image: img("photo-coming-soon-dome2"), description: "Chicken in makhani sauce with cheese", longDescription: "A pizza topped with chicken in a makhani sauce and cheese.", details: d(null, "Served hot", "Gluten, Dairy", null), keywords: ["chicken", "makhani", "butter chicken", "pizza"] },
  { id: "pz-06", categoryId: "pizza-pasta", subcategoryId: "pasta", name: "Alfredo Pasta", price: 359, veg: true, serves: 1, image: img("alfredo-pasta"), description: "Rich creamy parmesan garlic butter sauce", longDescription: "Pasta in a rich, creamy parmesan and garlic butter sauce.", details: d(null, "Served hot", "Gluten, Dairy", null), keywords: ["alfredo", "pasta", "white sauce", "parmesan"] },
  { id: "pz-07", categoryId: "pizza-pasta", subcategoryId: "pasta", name: "Pesto", price: 389, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "Fresh basil pine nut pesto sauce with parmesan", longDescription: "Pasta tossed in a fresh basil and pine nut pesto sauce, finished with parmesan.", details: d(null, "Served hot", "Gluten, Dairy, Tree nuts", null), keywords: ["pesto", "pasta", "basil", "green sauce"] },
  { id: "pz-08", categoryId: "pizza-pasta", subcategoryId: "pasta", name: "Aglio Olio", price: 379, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "Olive oil, sauteed garlic, chili flakes & parsley", longDescription: "Pasta tossed in olive oil with sauteed garlic, chili flakes and parsley.", details: d(null, "Served hot", "Gluten", null), keywords: ["aglio olio", "pasta", "garlic", "olive oil"] },

  // Rice bowls
  { id: "rb-03", categoryId: "rice-bowls", name: "Chicken Desi Bowl", price: 399, veg: false, serves: 1, image: img("photo-coming-soon-cloche"), description: "Tender chicken in spiced curd gravy with fragrant rice", longDescription: "Tender chicken in a spiced curd gravy, served with fragrant rice.", details: d(null, "Served hot", "Dairy", null), keywords: ["chicken", "curd", "desi", "rice"] },
  { id: "rb-04", categoryId: "rice-bowls", name: "Butter Chicken Bowl", price: 399, veg: false, serves: 1, image: img("photo-coming-soon-cloche"), description: "Rich makhani gravy over steamed basmati rice", longDescription: "Butter chicken in a rich makhani gravy over steamed basmati rice.", details: d(null, "Served hot", "Dairy", null), keywords: ["butter chicken", "chicken", "makhani", "rice"] },
  { id: "rb-05", categoryId: "rice-bowls", name: "Paneer Makhani Bowl", price: 379, veg: true, serves: 1, image: img("paneer-makhani-bowl-v2"), description: "Paneer in makhani gravy with rice", longDescription: "Paneer in a makhani gravy, served with rice.", details: d(null, "Served hot", "Dairy", null), keywords: ["paneer", "makhani", "rice"] },
  { id: "rb-06", categoryId: "rice-bowls", name: "Kheema Rice Bowl", price: 499, veg: false, serves: 1, image: img("photo-coming-soon-cloche"), description: "Slow-cooked minced meat served over herb basmati", longDescription: "Slow-cooked minced meat served over herb basmati rice.", details: d(null, "Served hot", null, null), keywords: ["kheema", "keema", "mince", "meat", "rice"] },
  { id: "rb-07", categoryId: "rice-bowls", name: "Grill Fish", price: 499, veg: false, serves: 1, image: img("photo-coming-soon-cloche"), description: "Grilled fish with pesto sauce, mashed potatoes and veggies", longDescription: "Grilled fish with pesto sauce, served with mashed potatoes and veggies.", details: d(null, "Served hot", "Fish", null), keywords: ["fish", "grilled", "pesto", "mashed potato"] },
  { id: "rb-08", categoryId: "rice-bowls", name: "Grill Chicken", price: 449, veg: false, serves: 1, image: img("photo-coming-soon-cloche"), description: "Slow grilled chicken with mashed potato, mushroom sauce", longDescription: "Slow grilled chicken with mashed potato and mushroom sauce.", details: d(null, "Served hot", null, null), keywords: ["chicken", "grilled", "mushroom", "mashed potato"] },
  { id: "rb-09", categoryId: "rice-bowls", name: "Ghee Roast Chicken with Parotta", price: 359, veg: false, serves: 1, image: img("ghee-roast-chicken-parotta"), description: "Fiery Mangalorean ghee roast chicken with parotta", longDescription: "Fiery Mangalorean ghee roast chicken served with parotta.", details: d(null, "Served hot", "Dairy", null), keywords: ["ghee roast", "chicken", "mangalorean", "parotta", "rice"] },

  // Burgers
  { id: "bg-02", categoryId: "burgers", name: "Mutton Kheema Burger", price: 449, veg: false, serves: 1, image: img("mutton-kheema-burger"), description: "Spiced mutton kheema in a toasted bun", longDescription: "A burger filled with spiced mutton kheema in a toasted bun.", details: d(null, "Served hot", "Gluten", null), keywords: ["mutton", "kheema", "keema", "burger"] },
  { id: "bg-03", categoryId: "burgers", name: "Veg Patty In-House Burger", price: 329, veg: true, serves: 1, image: img("veg-patty-in-house-burger-v3"), description: "Classic vegetable patty with cheddar cheese", longDescription: "A classic vegetable patty with cheddar cheese.", details: d(null, "Served hot", "Gluten, Dairy", null), keywords: ["veg", "patty", "cheddar", "burger"] },
  { id: "bg-04", categoryId: "burgers", name: "Buttermilk Fried Chicken Burger", price: 389, veg: false, serves: 1, image: img("buttermilk-fried-chicken-burger-v4"), description: "Crusted chicken fillet with lemon dill tartar sauce", longDescription: "A crusted buttermilk fried chicken fillet with lemon dill tartar sauce.", details: d(null, "Served hot", "Gluten, Dairy, Egg", null), keywords: ["chicken", "fried", "buttermilk", "tartar", "burger"] },

  // Desserts
  { id: "ds-01", categoryId: "desserts", name: "Sticky Toffee Pudding", price: 350, veg: true, serves: 1, badge: "Bestseller", image: img("berry-blossom"), description: "", longDescription: "", details: d(null, null, null, null), keywords: ["sticky toffee", "toffee", "pudding", "toffy", "cake"] },
  { id: "ds-04", categoryId: "desserts", name: "Warm Nutella French Toast", price: 399, veg: true, serves: 1, image: img("choco-toast-cream"), description: "Brioche, cocoa cream and berries", longDescription: "Brioche toast with whipped cocoa cream, fresh berries and an edible flower.", details: d("160g", "Served warm", "Gluten, Dairy", "Sugar 25 g"), keywords: ["chocolate", "toast", "nutella", "french toast"] },
  { id: "ds-05", categoryId: "desserts", name: "Strawberry French Toast", price: 419, veg: true, serves: 1, image: img("berry-cream-toast"), description: "Strawberries, blueberries, mascarpone", longDescription: "Thick French toast with mascarpone cream, strawberries and blueberries.", details: d("170g", "Served warm", "Gluten, Dairy, Egg", "Sugar 21 g"), keywords: ["french toast", "berries", "strawberry"], tags: ["breakfast"] },
  { id: "ds-06", categoryId: "desserts", name: "Chocolate Poured Strawberries", price: 379, veg: true, serves: 1, image: img("strawberry-coupe"), description: "", longDescription: "", details: d(null, null, null, null), keywords: ["chocolate", "strawberry", "strawberries", "poured"], tags: ["breakfast"] },
  { id: "ds-10", categoryId: "desserts", name: "Yogurt Bowl with Berry", price: 319, veg: false, egg: true, serves: 1, image: img("photo-coming-soon-cloche"), description: "Creamy yogurt topped with fresh berries", longDescription: "A bowl of creamy yogurt topped with fresh berries.", details: d("250g", "Served chilled", "Dairy, Egg", "Protein 10 g"), keywords: ["yogurt", "berry", "bowl"] },
  { id: "ds-11", categoryId: "desserts", name: "16 Layer Slice", price: 390, veg: false, egg: true, serves: 1, image: img("photo-coming-soon-cloche"), description: "Sixteen thin layers of cake and cream", longDescription: "A tall slice of cake built from sixteen thin layers of sponge and cream.", details: d("1 slice", "Served chilled", "Gluten, Dairy, Egg", "Sugar 34 g"), keywords: ["cake", "layer", "slice"] },
  { id: "ds-12", categoryId: "desserts", name: "Ferrero Rocher Slice", price: 390, veg: false, egg: true, serves: 1, image: img("photo-coming-soon-cloche"), description: "Chocolate hazelnut cake with Ferrero Rocher", longDescription: "A rich chocolate and hazelnut cake slice finished with Ferrero Rocher.", details: d("1 slice", "Served chilled", "Gluten, Dairy, Egg, Tree nuts", "Sugar 36 g"), keywords: ["cake", "chocolate", "hazelnut", "ferrero", "slice"] },
  { id: "ds-13", categoryId: "desserts", name: "Brownie With Icecream", price: 295, veg: false, egg: true, serves: 1, image: img("photo-coming-soon-cloche"), description: "", longDescription: "", details: d(null, null, null, null), keywords: ["brownie", "ice cream", "icecream", "chocolate"] },
  { id: "ds-14", categoryId: "desserts", name: "Nutella Strawberry Croissant", price: 409, veg: false, egg: true, serves: 1, image: img("photo-coming-soon-cloche"), description: "", longDescription: "", details: d(null, null, null, null), keywords: ["nutella", "strawberry", "croissant", "chocolate"] },
  { id: "ds-15", categoryId: "desserts", name: "Chocolate Strawberry Pancakes", price: 419, veg: false, egg: true, serves: 1, image: img("photo-coming-soon-cloche"), description: "", longDescription: "", details: d(null, null, null, null), keywords: ["chocolate", "strawberry", "pancakes", "pancake"] },

  // Cold beverages
  // Blend (names and prices from the cafe, 14 Dec 2026). No photos or descriptions yet.
  { id: "bl-01", categoryId: "hot-coffee", subcategoryId: "blend", name: "Biscoff Blend", price: 349, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["blend", "shake", "biscoff", "cookie"] },
  { id: "bl-02", categoryId: "hot-coffee", subcategoryId: "blend", name: "Brownie Blend", price: 369, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["blend", "shake", "brownie", "chocolate"] },
  { id: "bl-03", categoryId: "hot-coffee", subcategoryId: "blend", name: "Og Cold Coffee", price: 319, veg: true, serves: 1, image: img("og-cold-coffee"), description: "", longDescription: "", keywords: ["blend", "shake", "cold coffee", "og", "coffee"] },
  { id: "bl-04", categoryId: "hot-coffee", subcategoryId: "blend", name: "Hazelnut Blend", price: 359, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["blend", "shake", "hazelnut"] },
  { id: "bl-05", categoryId: "hot-coffee", subcategoryId: "blend", name: "Matcha Blend", price: 339, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["blend", "shake", "matcha", "green tea"] },
  { id: "bl-06", categoryId: "hot-coffee", subcategoryId: "blend", name: "Choco Blend", price: 339, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["blend", "shake", "chocolate", "choco"] },
  // Mocktails and Cold Pressed Juice (names and prices from the cafe, 14 Dec 2026). No photos or descriptions yet.
  { id: "mk-01", categoryId: "cold-beverages", subcategoryId: "mocktails", name: "Peach Ice Mojito", price: 239, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["mocktail", "mojito", "peach", "iced"] },
  { id: "mk-02", categoryId: "cold-beverages", subcategoryId: "mocktails", name: "Blue Mojito", price: 239, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["mocktail", "mojito", "blue", "curacao"] },
  { id: "mk-03", categoryId: "cold-beverages", subcategoryId: "mocktails", name: "Fresh Lime Soda", price: 219, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["mocktail", "cooler", "lime", "soda", "nimbu"] },
  { id: "mk-04", categoryId: "cold-beverages", subcategoryId: "mocktails", name: "Mango Mojito", price: 239, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["mocktail", "mojito", "mango"] },
  { id: "mk-05", categoryId: "cold-beverages", subcategoryId: "mocktails", name: "Virgin Mojito", price: 239, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["mocktail", "mojito", "virgin", "mint", "lime"] },
  { id: "cj-01", categoryId: "cold-beverages", subcategoryId: "cold-pressed-juice", name: "Watermelon", price: 219, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["juice", "cold pressed", "fresh juice", "watermelon"] },
  { id: "cj-02", categoryId: "cold-beverages", subcategoryId: "cold-pressed-juice", name: "Valencia Orange", price: 219, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["juice", "cold pressed", "fresh juice", "orange", "valencia"] },

  // Coffee (names and prices from the cafe, 14 Dec 2026; replaces Lorella Cappuccino and Café Latte). No photos or descriptions yet.
  { id: "hc-03", categoryId: "hot-coffee", subcategoryId: "coffee", customisable: true, name: "Cappuccino", price: 229, veg: true, serves: 1, image: img("lorella-latte-art-cup"), description: "", longDescription: "", keywords: ["coffee", "cappuccino"] },
  { id: "hc-04", categoryId: "hot-coffee", subcategoryId: "coffee", customisable: true, addOnGroups: tempAndMilk, name: "Latte", price: 239, veg: true, serves: 1, image: img("latte-cup-saucer"), description: "", longDescription: "", keywords: ["coffee", "latte"] },
  { id: "hc-07", categoryId: "hot-coffee", subcategoryId: "coffee", customisable: true, name: "Espresso", price: 139, veg: true, serves: 1, image: img("espresso-cup-saucer"), description: "", longDescription: "", keywords: ["coffee", "espresso", "shot"] },
  { id: "hc-11", categoryId: "hot-coffee", subcategoryId: "coffee", name: "Long Black", price: 179, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "long black", "black coffee", "americano", "espresso"] },
  { id: "hc-06", categoryId: "hot-coffee", subcategoryId: "coffee", customisable: true, name: "Hot Chocolate", price: 279, veg: true, serves: 1, image: img("hot-chocolate-cup-saucer"), description: "", longDescription: "", keywords: ["coffee", "hot chocolate", "chocolate", "cocoa"] },
  { id: "hc-05", categoryId: "hot-coffee", subcategoryId: "coffee", customisable: true, addOnGroups: tempAndMilk, name: "Cafe Mocha", price: 249, veg: true, serves: 1, image: img("lorella-latte-art-cup"), description: "", longDescription: "", keywords: ["coffee", "mocha", "chocolate"] },
  { id: "hc-08", categoryId: "hot-coffee", subcategoryId: "coffee", customisable: true, addOnGroups: tempAndMilk, name: "Spanish Latte", price: 269, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "spanish latte", "latte", "condensed milk"] },
  { id: "hc-09", categoryId: "hot-coffee", subcategoryId: "coffee", name: "Peppermint Latte", price: 295, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "peppermint", "mint", "latte"] },
  { id: "hc-10", categoryId: "hot-coffee", subcategoryId: "coffee", name: "White Chocolate Mocha", price: 385, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "white chocolate", "mocha"] },
  // Signature Coffee (names and prices from the cafe, 14 Dec 2026). No photos or descriptions yet; "Serves 1" like every other drink.
  { id: "sc-01", categoryId: "hot-coffee", subcategoryId: "signature-coffee", name: "Vietnamese Coffee", price: 319, veg: true, serves: 1, image: img("vietnamese-coffee"), description: "", longDescription: "", keywords: ["coffee", "signature", "vietnamese", "condensed milk"] },
  { id: "sc-02", categoryId: "hot-coffee", subcategoryId: "signature-coffee", name: "Sea Salt Montblanc", price: 389, veg: true, serves: 1, image: img("sea-salt-montblanc"), description: "", longDescription: "", keywords: ["coffee", "signature", "sea salt", "montblanc", "mont blanc"] },
  { id: "sc-03", categoryId: "hot-coffee", subcategoryId: "signature-coffee", customisable: true, addOns: hotOrCold, addOnsTitle: "Temperature", name: "Pour Over", price: 329, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "signature", "pour over", "filter", "drip"] },
  { id: "sc-04", categoryId: "hot-coffee", subcategoryId: "signature-coffee", name: "Cranberry Espresso", price: 319, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "signature", "cranberry", "espresso"] },
  { id: "sc-05", categoryId: "hot-coffee", subcategoryId: "signature-coffee", name: "Classic Cold Brew", price: 339, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "signature", "cold brew", "iced"] },
  { id: "sc-06", categoryId: "hot-coffee", subcategoryId: "signature-coffee", name: "Valencia Espresso", price: 319, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["coffee", "signature", "valencia", "orange", "espresso"] },
  { id: "sc-07", categoryId: "hot-coffee", subcategoryId: "signature-coffee", name: "Apple Cinnamon Cloud", price: 329, veg: true, serves: 1, image: img("apple-cinnamon-cloud"), description: "", longDescription: "", keywords: ["coffee", "signature", "apple", "cinnamon", "cloud"] },
  // Matcha (names and prices from the cafe, 14 Dec 2026). No photos or descriptions yet; "Serves 1" like every other drink.
  { id: "mt-01", categoryId: "hot-coffee", subcategoryId: "matcha", name: "Strawberry Matcha Cloud", price: 349, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["matcha", "green tea", "strawberry", "cloud"] },
  { id: "mt-02", categoryId: "hot-coffee", subcategoryId: "matcha", customisable: true, addOns: hotOrCold, addOnsTitle: "Temperature", name: "Matcha Latte", price: 319, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["matcha", "green tea", "latte"] },
  { id: "mt-03", categoryId: "hot-coffee", subcategoryId: "matcha", name: "Mango Matcha Cloud", price: 349, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["matcha", "green tea", "mango", "cloud"] },
  { id: "mt-04", categoryId: "hot-coffee", subcategoryId: "matcha", name: "Salted Caramel Matcha", price: 329, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["matcha", "green tea", "salted caramel", "caramel"] },
  { id: "mt-05", categoryId: "hot-coffee", subcategoryId: "matcha", name: "White Chocolate Matcha", price: 385, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["matcha", "green tea", "white chocolate", "chocolate"] },
  { id: "mt-06", categoryId: "hot-coffee", subcategoryId: "matcha", name: "Coconut Matcha Cloud", price: 399, veg: true, serves: 1, image: img("photo-coming-soon-dome2"), description: "", longDescription: "", keywords: ["matcha", "green tea", "coconut", "cloud"] },
];
