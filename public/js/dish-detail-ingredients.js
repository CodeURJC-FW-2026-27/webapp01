

let originalContent;

async function refreshDishIngredientsAndLabels(dishId) {
    const response = await fetch(`/show_dish?dishId=${encodeURIComponent(dishId)}`);
    if (response.ok) {
        const updatedPage = new DOMParser().parseFromString(await response.text(), "text/html");
        document.getElementById("ingredient-list").innerHTML =
            updatedPage.getElementById("ingredient-list").innerHTML;
        document.getElementById("dish-dietary-labels").innerHTML =
            updatedPage.getElementById("dish-dietary-labels").innerHTML;

    }
    else {
        showIngredientServerErrors(["Could not refresh the dish details."]);
    }

}

function showIngredientServerErrors(errors) {
    const errorList = document.getElementById("ingredientServerErrors");
    errorList.replaceChildren();

    if (errors.length === 0) {
        return;
    }

    errors.forEach(message => {
        const item = document.createElement("li");
        item.textContent = message;
        errorList.appendChild(item);
    });

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("ingredientServerErrorModal")
    ).show();
}


async function editIngredientShowForm(id, ingredientName) {

    if (!confirm("Edit this ingredient?")) {
        return;
    }
    const spinner = document.getElementById('dish-spinner');
    spinner.hidden = false;

    try {
        const url = `/edit_dish_ingredient/${id}?name=${encodeURIComponent(ingredientName)}`;
        const response = await fetch(url);

        if (response.ok) {
            const editPage = new DOMParser().parseFromString(await response.text(), 'text/html');

            const actualContent = document.getElementsByTagName("html")[0];
            const editPageContent = editPage.getElementsByTagName("html")[0];

            originalContent = actualContent.innerHTML;
            actualContent.innerHTML = editPageContent.innerHTML;
        }
        else {
            const res = await response.json();
            showIngredientServerErrors(
                Object.values(res.errors ?? {}).filter(message => typeof message === "string")
            );
        }
    } catch (error) {
        console.error(error);
        showIngredientServerErrors(["Could not load the ingredient edit form."]);
    } finally {
        spinner.hidden = true;
    }

}


async function cancelEditIngredient() {
    const actualContent = document.getElementsByTagName("html")[0];
    actualContent.innerHTML = originalContent;

    const spinner = document.getElementById('dish-spinner');
    spinner.hidden = true;
};



async function editIngredient(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const nameInput = document.getElementById("ingredientName");
    const nameFeedback = document.getElementById("ingredientName_feedback");
    nameInput.setCustomValidity("");
    nameInput.classList.remove("is-invalid");
    nameFeedback.textContent = "Enter an ingredient name.";

    if (!form.checkValidity()) {
        nameInput.classList.add("is-invalid");
        nameFeedback.textContent = "Enter an ingredient name.";
        return;
    }

    if (!confirm("Save changes to this Ingredient?")) {
        alert("Ingredient was not edited")
        return;
    }

    const spinner = document.getElementById('dish-spinner');
    spinner.hidden = false;
    const formData = new FormData(form);

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            body: new URLSearchParams(formData)
        });
        const res = await response.json();

        if (response.ok) {

            const actualContent = document.getElementsByTagName("html")[0];

            const updatedPage = await fetch(`/show_dish?dishId=${encodeURIComponent(res.dishId)}`);
            const updatedPageContent = new DOMParser().parseFromString(
                await updatedPage.text(),
                "text/html"
            );

            actualContent.innerHTML = updatedPageContent.documentElement.innerHTML;

            alert("Ingredient has been updated!");
        }
        else {
            if (res.errors?.name) {
                nameInput.setCustomValidity(res.errors.name);
                nameInput.classList.add("is-invalid");
                nameFeedback.textContent = res.errors.name;
            }
            showIngredientServerErrors(
                Object.values(res.errors ?? {}).filter(message => typeof message === "string")
            );
        }
    } catch (error) {
        console.error(error);
        showIngredientServerErrors(["Could not save the ingredient."]);
    } finally {
        spinner.hidden = true;
    }
};



async function newIngredient(event) {

    event.preventDefault();

    const form = event.currentTarget;
    const nameInput = document.getElementById("newIngredient_name");
    const nameFeedback = document.getElementById("newIngredient_name_feedback");
    nameInput.setCustomValidity("");
    nameInput.classList.remove("is-invalid");
    nameFeedback.textContent = "Enter an ingredient name.";

    if (!form.checkValidity()) {
        nameInput.classList.add("is-invalid");
        nameFeedback.textContent = "Enter an ingredient name.";
        return;
    }

    if (!confirm("Add this ingredient to the dish?")) {
        alert("Element was not added to the dish")
        return;
    }

    const spinner = document.getElementById('dish-spinner');
    spinner.hidden = false;

    const formData = new FormData(form);

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            body: new URLSearchParams(formData)
        });


        if (response.ok) {
            alert("New Ingredient has been saved!");
            await refreshDishIngredientsAndLabels(form.action.split("/").pop());

            form.reset();

        }
        else {
            const res = await response.json();

            if (res.errors?.name) {
                nameInput.setCustomValidity(res.errors.name);
                nameInput.classList.add("is-invalid");
                nameFeedback.textContent = res.errors.name;
            }
            showIngredientServerErrors(
                Object.values(res.errors ?? {}).filter(message => typeof message === "string")
            );
        };

    } catch (error) {
        console.error(error);
        showIngredientServerErrors(["Could not add the ingredient."]);
    } finally {
        spinner.hidden = true;
    }

};


async function cancelNewIngredient() {
    const nameInput = document.getElementById("newIngredient_name");
    const nameFeedback = document.getElementById("newIngredient_name_feedback");
    nameInput.setCustomValidity("");
    nameInput.classList.remove("is-invalid");
    nameFeedback.textContent = "Enter an ingredient name.";
};


async function deleteIngredient(id, ingredientName) {

    if (!confirm("Remove this ingredient from the dish?")) {
        return;
    }

    const spinner = document.getElementById('dish-spinner');
    spinner.hidden = false;

    try {

        const url = `/delete_dish_ingredient/${id}?name=${ingredientName}`;
        const response = await fetch(url, { method: 'POST' });

        if (response.ok) {
            await refreshDishIngredientsAndLabels(id);
            alert("Ingredient has been deleted.");

        } else {
            const res = await response.json();
            showIngredientServerErrors(
                Object.values(res.errors ?? {}).filter(message => typeof message === "string")
            );
        };
    } catch (error) {
        console.error(error);
        showIngredientServerErrors(["Could not remove the ingredient."]);
    } finally {
        spinner.hidden = true;
    }
};
