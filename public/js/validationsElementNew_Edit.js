
document.addEventListener('DOMContentLoaded', () => {
    var formulario = document.getElementById("productForm");
    formulario.addEventListener('submit', async (event) => {//Careful with the async
        event.preventDefault();

        const formData = new FormData(event.target);
        let errorFlag = false;
        let dialogMessage = "";
        //------------------------
        //Form values:
        let infoName = document.getElementById("newdishName")?.value.trim();
        let infoHealingProperties = document.getElementById("newdishHealingProperties").value.trim();
        let infoTypeOfMeal = document.getElementById("newdishTypeofmeal").value.trim();
        let infoChef = document.getElementById("newdishChef").value.trim();
        let infoFoodCriticReview = document.getElementById("newdishReview").value.trim();

        let infoFoodCriticReviewNumber = parseFloat(infoFoodCriticReview);
        let infoDishPrice = document.getElementById("newdishPrice").value.trim();

        let infoDishPriceNumber = parseFloat(infoDishPrice);
        let infoDishDescription = document.getElementById("newdishDescription").value.trim();


        //--------------------
        //Form ErrorLabels: (d-none is the class that hides the error labels)
        let errorName = document.getElementById("newDishNameErrorLabel");
        errorName.classList.replace("d-block", "d-none");

        let errorHealingProperties = document.getElementById("newdishHealingPropertiesErrorLabel");
        errorHealingProperties.classList.replace("d-block", "d-none");

        let errorTypeOfMeal = document.getElementById("newdishTypeofmealErrorLabel");
        errorTypeOfMeal.classList.replace("d-block", "d-none");

        let errorChef = document.getElementById("newdishChefErrorLabel");
        errorChef.classList.replace("d-block", "d-none");

        let errorDishReview = document.getElementById("newdishReviewErrorLabel");
        errorDishReview.classList.replace("d-block", "d-none");

        let errorDishPrice = document.getElementById("newdishPriceErrorLabel");
        errorDishPrice.classList.replace("d-block", "d-none");

        let errorDescription = document.getElementById("newdishDescriptionErrorLabel");
        errorDescription.classList.replace("d-block", "d-none");

        let errorImage = document.getElementById("newdishImageErrorLabel");
        errorImage.classList.replace("d-block", "d-none");
        //----------------------


        if (!infoName) {
            errorFlag = true;
            errorName.innerHTML = "This cannot be empty!";
            errorName.classList.replace("d-none", "d-block");
            // errorName.hidden=false;
        } else if (infoName[0].toUpperCase() !== infoName[0]) {
            errorFlag = true;
            errorName.innerHTML = "The first letter must be a capital letter!";
            errorName.classList.replace("d-none", "d-block");

            dialogMessage += "The first letter of the name must be a capital letter!\n";
        }
        if (!infoHealingProperties) {
            errorFlag = true;
            errorHealingProperties.innerHTML = "This cannot be empty!";
            errorHealingProperties.classList.replace("d-none", "d-block");

            dialogMessage += "You cant skip the Healing Properties!\n";
        }

        if (!infoTypeOfMeal) {
            errorFlag = true;
            errorTypeOfMeal.innerHTML = "This must be selected!";
            errorTypeOfMeal.classList.replace("d-none", "d-block");

            dialogMessage += "The type of meal must be selected!\n";
        }
        if (!infoChef) {
            errorFlag = true;
            errorChef.innerHTML = "This must be selected!";
            errorChef.classList.replace("d-none", "d-block");

            dialogMessage += "The chef must be selected!\n";
        }

        if (!infoFoodCriticReview) {
            errorFlag = true;
            errorDishReview.innerHTML = "This cannot be empty";
            errorDishReview.classList.replace("d-none", "d-block");
            dialogMessage += "The food critic review can't be empty!\n";
        } else if (!Number.isFinite(infoFoodCriticReviewNumber) || infoFoodCriticReviewNumber < 0 || infoFoodCriticReviewNumber > 5) {
            errorFlag = true;
            errorDishReview.innerHTML = "The review must be between 0 and 5";
            errorDishReview.classList.replace("d-none", "d-block");

            dialogMessage += "The review must be between 0 and 5!\n";
        }


        if (!infoDishPrice) {
            errorFlag = true;
            errorDishPrice.innerHTML = "This cannot be empty";
            errorDishPrice.classList.replace("d-none", "d-block");
            dialogMessage += "The dish price can't be empty!\n";
        } else if (!Number.isFinite(infoDishPriceNumber) || infoDishPriceNumber < 0 || infoDishPriceNumber > 1000) {
            errorFlag = true;
            errorDishPrice.innerHTML = "The price must be between 0 and 1000, with at most two decimal places";
            errorDishPrice.classList.replace("d-none", "d-block");
            dialogMessage += "The price must be between 0 and 1000, with at most two decimal places\n";
        }

        if (!infoDishDescription) {
            errorFlag = true;
            errorDescription.innerHTML = "This cannot be empty";
            errorDescription.classList.replace("d-none", "d-block");
            dialogMessage += "The description can't be empty!\n";
        }

        // Check whether this form can use an existing image or needs a new file.
        const typeForm = document.getElementById("formMode").getAttribute("value");
        const hasSavedImage = Boolean(document.getElementById("previous-image")?.getAttribute("value"));
        // The edit form sets this flag when its image preview is cleared with the X.
        const imageCleared = document.getElementById("imageCleared")?.value === "true";
        // Require a file unless edit mode still has its saved image intact.
        if (!document.getElementById("newDishImage").files.length && !(typeForm === "edit" && hasSavedImage && !imageCleared)) {
            errorFlag = true;
            errorImage.innerHTML = "Please select an image";
            errorImage.classList.replace("d-none", "d-block");
            dialogMessage += "Select an image!\n";
        }

        if (!errorFlag) {

            let endpoint = "/new_dish";
            let confirmMessage = "¿Seguro que quieres realizar la accion?";
            let finishMessage = "Accion realizada correctamente";
            
            if (typeForm === "edit") {
                confirmMessage = "¿Seguro que quieres editar el plato?";
                finishMessage = "Plato editado correctamente!"
                endpoint = `/edit_dish/${document.getElementById("dishId").getAttribute("value")}`;
            } else {
                confirmMessage = "¿Seguro que quieres añadir el nuevo plato?";
                finishMessage = "Plato insertado correctamente!";
                endpoint = "/new_dish";
            }

            const confirm = window.confirm(confirmMessage);
            if (confirm) {
                document.getElementById("dish-spinner").hidden = false;
                const response = await fetch(endpoint, {
                    method: "POST",
                    body: formData
                });


                var dishData = await response.json();
                console.log(dishData);
                console.log(response.status);
                console.log(response.ok);

                //To remove the pending image (on the pending folder) if the dish was created successfully
                if (response.ok) {
                    console.log("DishErrorMessage: " + dishData.dishErrorMessage);

                    // Remove the previous upload only when a replacement was sent.
                    if (typeForm === "edit" && document.getElementById("newDishImage").files.length) {

                        const imageFileName = document.getElementById('previous-image')?.getAttribute('value') || '';
                        if(imageFileName){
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

                    alert(finishMessage);
                    //Relocates to INDEX if everything's ok from ajax (No need to touch router for this)
                    // window.location.href = "/";
                    if (typeForm === "edit") {
                        const editedDishId = document.getElementById("dishId").getAttribute("value");
                        window.location.href = `/show_dish?dishId=${editedDishId}`;
                    }else{
                        let responseLastId = await fetch('/new_dish/toEdit', {
                            method: "POST",
                            body: formData
                        });
                        const data = await responseLastId.json();

                        if (responseLastId.ok) {
                            window.location.href = `/show_dish?dishId=${data.newId}`;
                        } else {
                            document.getElementById("dish-spinner").hidden = true;
                            alert("Error al redirigir al plato creado");
                        }
                    }


                } else {
                    document.getElementById("dish-spinner").hidden = true;
                    if (dishData.dishErrorMessage !== '') {
                        errorName.innerHTML = 'This dish name already exists!';
                        errorName.classList.replace("d-none", "d-block"); }  
                }
            }

        } else {
            alert(dialogMessage);
        }

    });

});
