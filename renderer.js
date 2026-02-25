// ================= CALCULATION FUNCTION =================

function estimateCalories(meal) {
    let count = 0;
    for (let i = 1; i <= 20; i++) {
        if (meal[`strIngredient${i}`] && meal[`strIngredient${i}`] !== "") {
            count++;
        }
    }
    return count * 50;
}

// ================= SEARCH FUNCTION =================

async function searchMeal() {

    const mealName = document.getElementById("searchMeal").value;

    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${mealName}`);
    const data = await response.json();

    if (!data.meals) {
        document.getElementById("mealResult").innerHTML = "<p>No meal found.</p>";
        return;
    }

    let output = "";

    for (let meal of data.meals) {

        const calories = estimateCalories(meal);

        let vegetarianLabel = meal.strCategory === "Vegetarian"
            ? "<p class='veg'> Vegetarian </p>"
            : "<p class='nonveg'>Non-Vegetarian</p>";

        let suggestion = "";
        if (calories < 400) suggestion = "Light & healthy choice.";
        else if (calories < 800) suggestion = "Balanced meal.";
        else suggestion = "High calorie meal.";

        output += `
            <div class="meal-card">
                <h2>${meal.strMeal}</h2>
                <img src="${meal.strMealThumb}">
                <p><strong>Category:</strong> ${meal.strCategory}</p>
                ${vegetarianLabel}
                <p><strong>Estimated Calories:</strong> ${calories} kcal</p>
                <p><strong>Suggestion:</strong> ${suggestion}</p>
                <button onclick="viewMeal('${meal.idMeal}')">View Details</button>
                <button onclick="addMeal('${meal.strMeal}', '${meal.strCategory}', ${calories})">
                    Add to Recommendation
                </button>
            </div>
        `;
    }

    document.getElementById("mealResult").innerHTML = output;
}
// ================= CRUD =================

function addMeal(name, category, calories) {

    let meals = JSON.parse(localStorage.getItem("meals")) || [];

    meals.push({ name, category, calories });

    localStorage.setItem("meals", JSON.stringify(meals));

    alert("Meal added successfully!");
}
function displayMeals() {

    let meals = JSON.parse(localStorage.getItem("meals")) || [];
    let output = "";
    let totalCalories = 0;

    meals.forEach((meal, index) => {

        totalCalories += meal.calories;

        output += `
            <div class="meal-card small">
                <h3>${meal.name}</h3>
                <p>${meal.category}</p>
                <p><strong>Calories:</strong> ${meal.calories} kcal</p>
                <button onclick="deleteMeal(${index})">Delete</button>
            </div>
        `;
    });

    output += `
        <div class="meal-card highlight">
            <h3>Total Calories of Saved Meals</h3>
            <p>${totalCalories} kcal</p>
        </div>
    `;

    if (document.getElementById("mealList")) {
        document.getElementById("mealList").innerHTML = output;
    }
}
function deleteMeal(index) {
    let meals = JSON.parse(localStorage.getItem("meals")) || [];
    meals.splice(index, 1);
    localStorage.setItem("meals", JSON.stringify(meals));
    displayMeals();
}

if (document.getElementById("mealList")) {
    displayMeals();
}
async function viewMeal(id) {

    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    const data = await response.json();
    const meal = data.meals[0];

    // Get category description
    const categoryResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/categories.php`);
    const categoryData = await categoryResponse.json();
    const categoryInfo = categoryData.categories.find(cat => cat.strCategory === meal.strCategory);
    const categoryDescription = categoryInfo ? categoryInfo.strCategoryDescription : "";

    let ingredientList = "";
    for (let i = 1; i <= 20; i++) {
        if (meal[`strIngredient${i}`] && meal[`strIngredient${i}`] !== "") {
            ingredientList += `<li>${meal[`strMeasure${i}`]} ${meal[`strIngredient${i}`]}</li>`;
        }
    }

    document.getElementById("mealResult").innerHTML = `
        <div class="meal-card">
            <h2>${meal.strMeal}</h2>
            <img src="${meal.strMealThumb}">
            
            <h3>Category Description</h3>
            <p>${categoryDescription}</p>

            <h3>Ingredients & Measurements</h3>
            <ul>${ingredientList}</ul>

            <h3>Cooking Instructions</h3>
            <p>${meal.strInstructions}</p>

            <button onclick="searchMeal()">Back</button>
        </div>
    `;
}
