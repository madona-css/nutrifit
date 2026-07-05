// DOM ELEMENTS
const loadingOverlay = document.getElementById("app-loading-overlay");
const sections = {
  meals: document.getElementById("meals-page"),
  products: document.getElementById("products-section"),
  foodlog: document.getElementById("foodlog-section"),
};
const searchInput = document.getElementById("search-input");
const recipesGrid = document.getElementById("recipes-grid");
const categoriesGrid = document.getElementById("categories-grid");
const filterButtons = document.querySelectorAll("#search-filters-section button");
const productSearchBtn = document.getElementById("search-product-btn");
const barcodeInput = document.getElementById("barcode-input");
const productSearchInput = document.getElementById("product-search-input");
const lookupBarcodeBtn = document.getElementById("lookup-barcode-btn");
const productsGrid = document.getElementById("products-grid");
const foodLogList = document.getElementById("logged-items-list");
const heroServings = document.getElementById("hero-servings");
const logBtn = document.getElementById("log-meal-btn");
let allRecipes = [];
let filteredRecipes = [];
// =====================
// SECTION NAVIGATION
// =====================
function showSection(name) {
  Object.values(sections).forEach(sec => (sec.style.display = "none"));
  sections[name].style.display = "block";
}

// Navigation links
document.querySelector('[href="#meals-page"]').onclick = (e) => {
  e.preventDefault();
  showSection("meals");
};

document.querySelector('[href="#products-section"]').onclick = (e) => {
  e.preventDefault();
  showSection("products");
};

document.querySelector('[href="#foodlog-section"]').onclick = (e) => {
  e.preventDefault();
  showSection("foodlog");
};

// =====================
// API LAYER
// =====================
const API = {
  meals: async (query = "") => {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`
    );
    const data = await res.json();
    return data.meals || [];
  },

  mealById: async (id) => {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
    );
    const data = await res.json();
    return data.meals?.[0];
  },

  categories: async () => {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/categories.php`
    );
    const data = await res.json();
    return data.categories || [];
  },

  areas: async () => {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/list.php?a=list`
    );
    const data = await res.json();
    return data.meals || [];
  },

  mealsByCategory: async (cat) => {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?c=${cat}`
    );
    const data = await res.json();
    return data.meals || [];
  },
  mealsByArea: async (area) => {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`
    );
    const data = await res.json();
    return data.meals || [];
  },
};
// =====================
//open card
//============
recipesGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".recipe-card");

  if (!card) return;


  getMealDetails(card.dataset.mealId);
});

async function getMealDetails(id) {
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
  );

  const data = await res.json();

  displayMealDetails(data.meals[0]);
}
//===============
// display
//=======

function displayMealDetails(meal) {
  if (!meal) return;

  document.getElementById("meal-details").style.display = "block";
  document.getElementById("meals-page").style.display = "none";

  const titleEl = document.getElementById("meal-title");
  const imageEl = document.getElementById("meal-image");

  if (titleEl) titleEl.textContent = meal.strMeal || "";
  if (imageEl) imageEl.src = meal.strMealThumb || "";

  const categoryEl = document.getElementById("meal-category");
  const areaEl = document.getElementById("meal-area");

  if (categoryEl) categoryEl.textContent = meal.strCategory || "N/A";
  if (areaEl) areaEl.textContent = meal.strArea || "N/A";

  renderIngredients(meal);
  renderInstructions(meal);
  renderVideo(meal.strYoutube);

  //  LOG BUTTON
  const logBtn = document.getElementById("log-meal-btn");

  if (logBtn) {
    logBtn.onclick = () => {
      addToFoodLog({
        id: meal.idMeal,
        name: meal.strMeal,
        image: meal.strMealThumb,
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      }, "meal");

      alert("Meal added to food log!");
    };
  }
}


function renderIngredients(meal) {
  const container = document.getElementById("ingredients-list");
  container.innerHTML = "";

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && ingredient.trim()) {
      container.innerHTML += `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
          <span class="text-gray-700">
            <span class="font-medium text-gray-900">${measure}</span>
            ${ingredient}
          </span>
        </div>
      `;
    }
  }
}
// =====================
// RENDER MEALS
// =====================
function renderMeals(meals) {
  recipesGrid.innerHTML = "";

  meals.slice(0, 25).forEach((meal) => {
    recipesGrid.innerHTML += `
 <div
              class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
              data-meal-id="${meal.idMeal}">
              <div class="relative h-48 overflow-hidden">
                <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src="${meal.strMealThumb}"
                  alt="${meal.strMeal}" loading="lazy" />
                <div class="absolute bottom-3 left-3 flex gap-2">
                  <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                    ${meal.strCategory}
                  </span>
                  <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
                    ${meal.strArea}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3
                  class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                  ${meal.strMeal}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                  Delicious recipe to try!
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                    ${meal.strCategory}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                    ${meal.strArea}
                  </span>
                </div>
              </div>
            </div>

    `;
  });
}
// =====================
// =====================
// RENDER CATEGORIES
// =====================
const categoryIcons = {
  Dessert: "fa-cake-candles",
  Lamb: "fa-paw",
  Pork: "fa-bacon",
  Goat: "fa-paw",
  Beef: "fa-burger",
  Seafood: "fa-fish",
  Vegetarian: "fa-leaf",
  Breakfast: "fa-coffee",
  Vegan: "fa-seedling",
  Chicken: "fa-drumstick-bite",
  Pasta: "fa-bowl-food",
  Default: "fa-utensils"
};


function getIcon(category) {
  return categoryIcons[category] || categoryIcons.Default;
}

function renderCategories(categories) {
  categoriesGrid.innerHTML = "";

  categories.forEach((cat) => {
    const icon = getIcon(cat.strCategory);

    categoriesGrid.innerHTML += `
      <div
        class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
        data-category="${cat.strCategory}"
      >
        <div class="flex items-center gap-2.5">
          
          <div
            class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
          >
            <i class="fa-solid ${icon}"></i>
          </div>

          <div>
            <h3 class="text-sm font-bold text-gray-900">
              ${cat.strCategory}
            </h3>
          </div>

        </div>
      </div>
    `;
  });
}


// =====================
// CLICK EVENTS (Meals / Categories)
// =====================
document.addEventListener("click", async (e) => {
  const mealCard = e.target.closest(".recipe-card");
  if (mealCard) {
    const meal = await API.mealById(mealCard.dataset.mealId);
  }

  const categoryCard = e.target.closest(".category-card");
  if (categoryCard) {
    const meals = await API.mealsByCategory(
      categoryCard.dataset.category
    );
    renderMeals(meals);
  }

});
//=====
//render video
//=====
function renderVideo(url) {
  const container = document.getElementById("video-container");
  if (!container || !url) return;

  let videoId = "";

  // case 1: normal youtube link
  if (url.includes("watch?v=")) {
    videoId = url.split("watch?v=")[1].split("&")[0];
  }

  // case 2: short link
  else if (url.includes("youtu.be/")) {
    videoId = url.split("youtu.be/")[1].split("?")[0];
  }

  // fallback safety
  if (!videoId) return;

  container.innerHTML = `
    <iframe
      width="100%"
      height="300"
      src="https://www.youtube.com/embed/${videoId}"
      frameborder="0"
      allowfullscreen>
    </iframe>
  `;
}
//==========
//render instructions
//=====
function renderInstructions(meal) {
  const container = document.getElementById("instructions");
  if (!container) return;

  container.innerHTML = `
    <h3 class="font-bold text-lg mb-2">Instructions</h3>
    <p class="text-gray-700 leading-6">
      ${meal.strInstructions || "No instructions available"}
    </p>
  `;
}
// =====================
// SEARCH MEALS
// =====================
searchInput.addEventListener("input", async () => {
  const meals = await API.meals(searchInput.value);
  renderMeals(meals);
});
document.getElementById("back-to-meals-btn").addEventListener("click", () => {
  document.getElementById("meal-details").style.display = "none";
  document.getElementById("meals-page").style.display = "block";
});
// =====================
// FOOD LOG (LocalStorage)
// =====================
function addToFoodLog(item, type) {
  let log = JSON.parse(localStorage.getItem("foodLog")) || [];

  log.push({
    id: item.id,
    name: item.name,
    image: item.image,
    type: type,
    calories: item.calories || 0,
    protein: item.protein || 0,
    carbs: item.carbs || 0,
    fat: item.fat || 0,
    date: new Date().toISOString()
  });

  localStorage.setItem("foodLog", JSON.stringify(log));

  renderFoodLog();
}
// =====================
function renderFoodLog() {
  const container = document.getElementById("logged-items-list");
  if (!container) return;

  let log = JSON.parse(localStorage.getItem("foodLog")) || [];

  container.innerHTML = log.length
    ? log.map(item => `
      <div class="flex items-center justify-between p-3 border-b">
        <div class="flex items-center gap-3">
          <img src="${item.image}" class="w-12 h-12 rounded object-cover">
          <div>
            <h4 class="font-bold">${item.name}</h4>
            <small class="text-gray-500">${item.type}</small>
          </div>
        </div>
        <div class="text-xs text-gray-600">
          ${item.calories} kcal
        </div>
      </div>
    `).join("")
    : "<p class='text-gray-500'>No items yet</p>";

  renderTotals();
}
//=======
//render total
//===========
function renderTotals() {
  let log = JSON.parse(localStorage.getItem("foodLog")) || [];

  const totals = log.reduce((acc, item) => {
    acc.calories += item.calories || 0;
    acc.protein += item.protein || 0;
    acc.carbs += item.carbs || 0;
    acc.fat += item.fat || 0;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const cal = document.getElementById("total-calories");
  const pro = document.getElementById("total-protein");
  const carb = document.getElementById("total-carbs");
  const fat = document.getElementById("total-fat");

  if (cal) cal.textContent = totals.calories;
  if (pro) pro.textContent = totals.protein;
  if (carb) carb.textContent = totals.carbs;
  if (fat) fat.textContent = totals.fat;
}
//=======

//===============
function navigate(section) {
  window.history.pushState({}, "", `#${section}`);
  showSection(section);
  renderFoodLog(); 
}

window.addEventListener("popstate", () => {
  const hash = location.hash.replace("#", "");
  showSection(hash || "meals");
});

window.addEventListener("load", () => {
  const hash = location.hash.replace("#", "");
  showSection(hash || "meals");
  renderFoodLog();
});
// =====================
// PRODUCT SCANNER
// =====================
const ProductAPI = {
  searchByName: async (name) => {
    const res = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${name}&json=1`
    );
    const data = await res.json();
    return data.products || [];
  },

  searchByBarcode: async (barcode) => {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`
    );
    const data = await res.json();
    return data.product;
  }
};
async function searchProduct() {
  const name = productSearchInput.value.trim();
  const barcode = barcodeInput.value.trim();

  productsGrid.innerHTML = "";

  let products = [];

  if (name) {
    products = await ProductAPI.searchByName(name);
  } else if (barcode) {
    const product = await ProductAPI.searchByBarcode(barcode);
    if (product) products = [product];
  }

  if (!products.length) {
    productsGrid.innerHTML = "<p>No results found</p>";
    return;
  }

  //  render new results 
  productsGrid.innerHTML = products.slice(0, 10).map(p => `
<div
  class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
  data-barcode="${p.code || ""}">

  <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">

    <img
      class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
      src="${p.image_url || p.image_front_url || ""}"
      alt="${p.product_name || "Product"}"
      loading="lazy" />

    <div
      class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase">
      Nutri-Score ${p.nutriscore_grade ? p.nutriscore_grade.toUpperCase() : "-"}
    </div>

    <div
      class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
      title="NOVA">
      ${p.nova_group || "-"}
    </div>

  </div>

  <div class="p-4">

    <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">
      ${p.brands || "Unknown Brand"}
    </p>

    <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
      ${p.product_name || "Unknown Product"}
    </h3>

    <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
      <span>
        <i class="fa-solid fa-weight-scale mr-1"></i>
        ${p.quantity || "-"}
      </span>

      <span>
        <i class="fa-solid fa-fire mr-1"></i>
        ${p.nutriments?.["energy-kcal_100g"] || 0} kcal/100g
      </span>
    </div>

    <div class="grid grid-cols-4 gap-1 text-center">

      <div class="bg-emerald-50 rounded p-1.5">
        <p class="text-xs font-bold text-emerald-700">
          ${p.nutriments?.proteins_100g || 0}g
        </p>
        <p class="text-[10px] text-gray-500">Protein</p>
      </div>

      <div class="bg-blue-50 rounded p-1.5">
        <p class="text-xs font-bold text-blue-700">
          ${p.nutriments?.carbohydrates_100g || 0}g
        </p>
        <p class="text-[10px] text-gray-500">Carbs</p>
      </div>

      <div class="bg-purple-50 rounded p-1.5">
        <p class="text-xs font-bold text-purple-700">
          ${p.nutriments?.fat_100g || 0}g
        </p>
        <p class="text-[10px] text-gray-500">Fat</p>
      </div>

      <div class="bg-orange-50 rounded p-1.5">
        <p class="text-xs font-bold text-orange-700">
          ${p.nutriments?.sugars_100g || 0}g
        </p>
        <p class="text-[10px] text-gray-500">Sugar</p>
      </div>

    </div>

 

  </div>

</div>
`).join("");
}

function addProductToLog(product) {
  addToFoodLog(
    {
      id: product.id || Date.now(),
      name: product.product_name,
      image: product.image_url || "",
    },
    "product"
  );
}

productSearchBtn.addEventListener("click", (e) => {
  e.preventDefault();
  searchProduct();
});
lookupBarcodeBtn.addEventListener("click", (e) => {
  e.preventDefault();
  searchProduct();
});


// =====================
// INIT APP
// =====================
window.addEventListener("load", async () => {
  // loading
  loadingOverlay.classList.add("opacity-0");

  setTimeout(() => {
    loadingOverlay.style.display = "none";
  }, 500);

  // default section
  showSection("meals");

  // load meals
  const meals = await API.meals();
  renderMeals(meals);

  const categories = await API.categories();
  renderCategories(categories);

  const areas = await API.areas();
});
///=======
//toggle button
const menuBtn = document.getElementById("header-menu-btn");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("sidebar-overlay");
const closeBtn = document.getElementById("sidebar-close-btn");

// OPEN sidebar
menuBtn?.addEventListener("click", () => {
  sidebar.classList.add("open");
  overlay.classList.remove("hidden");
});

// CLOSE with X
closeBtn?.addEventListener("click", () => {
  sidebar.classList.remove("open");
  overlay.classList.add("hidden");
});

// CLOSE with overlay click
overlay?.addEventListener("click", () => {
  sidebar.classList.remove("open");
  overlay.classList.add("hidden");
});  