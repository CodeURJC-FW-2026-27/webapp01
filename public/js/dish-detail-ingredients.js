

async function newIngredient(event) {
    if (!confirm("Add this ingredient to the dish?")) { // Ask for deleting confirmation
        alert("Element was not added to the dish")
        return;
    }


    event.preventDefault();

    const form = event.currentTarget;
    const errorInName = document.getElementById("error_name");
    errorInName.innerHTML = ""; // We hide the error and delete the error message
    errorInName.style.display = "none";

    const formData = new FormData(form);

    try {
        //Load the data from the form with post
        const response = await fetch(form.action, { //form.action represents the url in action on the form
            method: 'POST',
            body: new URLSearchParams(formData)
        });

        const res = await response.json();


        if (response.ok) {
            alert("New Ingredient has been saved!");

            const ingredient = res.ingredient;
            const dishId = new URL(form.action).pathname.split("/")[2]; // Pathname obtains the path of the url, we split it by "/" and take the third element which is the dishId ( [2] )
            
            // We can't just add the ingredient as it is because it won't adquire the list attributes withour recharging
            // We create the elements used in the detail page to add the new ingredient with the properties that all of them have on the list
            const item = document.createElement("li");
            item.className = "d-flex flex-column flex-md-row align-items-md-center gap-2";
            item.id = `ingredient-list-${ingredient.name}`;

            item.innerHTML = `
                <div class="d-flex gap-2 ms-md-auto align-items-center">
                     <a class="btn btn-sm btn-tertiary">Edit</a>
                     <button type="button" class="btn btn-sm btn-tertiary">Delete</button>
                </div>`;

            item.prepend(document.createTextNode(ingredient.name));

            const editButton = item.querySelector("a");
            editButton.href =
                `/dish/${dishId}/ingredient/edit?name=${encodeURIComponent(ingredient.name)}`;

            item.querySelector("button").onclick = () =>
                deleteIngredient(dishId, ingredient.name);

            document.getElementById("ingredient-list").append(item);

        }
        else {
            if (res.errors?.name) {
                alert(res.errors.name);
                errorInName.innerHTML = res.errors.name;
                errorInName.style.display = "block";
            }
            else {
                alert(res.errors?.reason ?? "Ingredient couldn't be saved"); // If res.errors.reason doesn't exist, the string loads instead.
            };

        };

    } catch (error) {
        console.error(error);
        alert("An error has ocurred trying to reach the router or with json files.");
    }

};


async function deleteIngredient(id, ingredientName) {

    if (!confirm("Remove this ingredient from the dish?")) { // Ask for deleting confirmation
        return;
    }

    try {

        const url = `/delete_dish_ingredient/${id}?name=${ingredientName}`;
        const response = await fetch(url, { method: 'POST' }); // The navegator can anticipate get requests, so it's safer to use a post method even if it's not a form

        if (response.ok) {
            document.getElementById(`ingredient-list-${ingredientName}`).remove();
            alert("Ingredient has been deleted.");

        } else {
            const res = await response.json();
            alert(res.errors?.reason ?? "Ingredient couldn't be removed");
        };
    } catch (error) {
        console.error(error);
        alert("An error has ocurred trying to reach the router or with json files.");
    };
};

