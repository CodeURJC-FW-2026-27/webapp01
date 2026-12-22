
function showDishServerErrors(responseData) {
    const errorMessages = [
        responseData.nameError,
        responseData.healingPropertiesError,
        responseData.typeOfMealError,
        responseData.chefError,
        responseData.foodCriticReviewError,
        responseData.dishPriceError,
        responseData.descriptionError,
        responseData.imageError,
        responseData.dishErrorMessage,
        responseData.error
    ].filter(message => typeof message === "string" && message.trim() !== "");

    const errorList = document.getElementById("dishServerErrors");
    errorList.replaceChildren();

    if (errorMessages.length === 0) {
        errorMessages.push("The server could not process the form.");
    }

    errorMessages.forEach(message => {
        const item = document.createElement("li");
        item.textContent = message;
        errorList.appendChild(item);
    });

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("dishServerErrorModal")
    ).show();
}

document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById("productForm");
    const nameInput = document.getElementById("newdishName");
    const imageInput = document.getElementById("newDishImage");
    const spinner = document.getElementById("dish-spinner");

    nameInput.addEventListener("input", () => {
        nameInput.setCustomValidity("");
        nameInput.classList.remove("is-invalid");
    });
    imageInput.addEventListener("change", () => {
        imageInput.classList.remove("is-invalid");
    });

    formulario.addEventListener('submit', async (event) => {
        event.preventDefault();
        formulario.classList.add("was-validated");

        const nameFeedback = document.getElementById("newDishNameErrorLabel");
        const imageFeedback = document.getElementById("newdishImageErrorLabel");
        const typeForm = document.getElementById("formMode").getAttribute("value");
        const hasSavedImage = Boolean(document.getElementById("previous-image")?.getAttribute("value"));
        const imageCleared = document.getElementById("imageCleared")?.value === "true";
        const formData = new FormData(formulario);

        nameInput.setCustomValidity("");
        nameInput.classList.remove("is-invalid");
        imageInput.classList.remove("is-invalid");

        const imageIsMissing = !imageInput.files.length &&
            !(typeForm === "edit" && hasSavedImage && !imageCleared);
        const formIsInvalid = !formulario.checkValidity();
        const nameIsMissing = !nameInput.value.trim();

        if (imageIsMissing) {
            imageInput.classList.add("is-invalid");
            imageFeedback.textContent = "Please select an image.";
        }

        if (nameIsMissing) {
            nameInput.classList.add("is-invalid");
            nameFeedback.textContent = "Enter a dish name.";
        }

        if (formIsInvalid || nameIsMissing || imageIsMissing) {
            return;
        }

        const validationData = new URLSearchParams({
            newdishName: nameInput.value,
            dishId: typeForm === "edit" ? document.getElementById("dishId").getAttribute("value") : ''
        });
        spinner.hidden = false;
        let validationResponse;
        let validationResult;

        try {
            validationResponse = await fetch("/dish-validations", {
                method: "POST",
                body: validationData
            });
            validationResult = await validationResponse.json();
        } catch (error) {
            spinner.hidden = true;
            console.error("Could not validate the dish:", error);
            showDishServerErrors({ error: "Could not validate the dish. Please try again." });
            return;
        }
        spinner.hidden = true;

        if (!validationResponse.ok) {
            console.error("Dish validation failed on the server:", validationResult);
            showDishServerErrors(validationResult);
            return;
        }

        if (validationResult.nameError) {
            nameInput.setCustomValidity(validationResult.nameError);
            nameInput.classList.add("is-invalid");
            nameFeedback.textContent = validationResult.nameError;
            showDishServerErrors(validationResult);
            return;
        }

        const confirmMessage = typeForm === "edit"
            ? "¿Seguro que quieres editar el plato?"
            : "¿Seguro que quieres añadir el nuevo plato?";
        const finishMessage = typeForm === "edit"
            ? "Plato editado correctamente!"
            : "Plato insertado correctamente!";
        const endpoint = typeForm === "edit"
            ? `/edit_dish/${document.getElementById("dishId").getAttribute("value")}`
            : "/new_dish";
        const confirm = window.confirm(confirmMessage);
        if (!confirm) {
            return;
        }

        spinner.hidden = false;
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                body: formData
            });
            const dishData = await response.json();

            if (!response.ok) {
                spinner.hidden = true;
                console.error("Dish save failed on the server:", dishData);
                showDishServerErrors(dishData);
                return;
            }

            // Remove the previous upload only when a replacement was sent.
            if (typeForm === "edit" && imageInput.files.length) {

                const imageFileName = document.getElementById('previous-image')?.getAttribute('value') || '';
                if (imageFileName) {
                    const cleanupUploadResponse = await fetch(`/remove-previous-upload-image?imageFileName=${imageFileName}`);
                    if (!cleanupUploadResponse.ok) {
                        console.error('Could not remove upload images.');
                    }
                } else {
                    console.error('The previous image name couldnot be found');
                }
            }

            const cleanupPendindResponse = await fetch('/remove-pending-image');
            if (!cleanupPendindResponse.ok) {
                console.error('Could not remove pending images.');
            }

            if (typeForm === "edit") {
                const editedDishId = document.getElementById("dishId").getAttribute("value");
                spinner.hidden = true;
                alert(finishMessage);
                window.location.href = `/show_dish?dishId=${editedDishId}`;
            } else {
                const responseLastId = await fetch('/new_dish/toEdit', {
                    method: "POST",
                    body: formData
                });
                const data = await responseLastId.json();

                if (responseLastId.ok) {
                    spinner.hidden = true;
                    alert(finishMessage);
                    window.location.href = `/show_dish?dishId=${data.newId}`;
                } else {
                    spinner.hidden = true;
                    alert("Error al redirigir al plato creado");
                }
            }
        } catch (error) {
            spinner.hidden = true;
            console.error("Could not save the dish:", error);
            showDishServerErrors({ error: "Could not save the dish. Please try again." });
        }
    });

});
