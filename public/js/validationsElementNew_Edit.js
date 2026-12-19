//TODO falta redirigir de nuevo a index despues de meter un plato
document.addEventListener('DOMContentLoaded', () => {
    var formulario = document.getElementById("productForm");
    formulario.addEventListener('submit', async (event) => {//Careful with the async
        event.preventDefault();

        console.log("ENTRO A LA FUNCION DE VALIDACION");
        const formData = new FormData(event.target);
        let errorFlag = false;
        let dialogMessage = "";
        console.log(formData);
        console.log('------------------');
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

        //--------------------
        //Form ErrorLabels:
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
            // errorName.hidden=false;
            dialogMessage += "The first letter of the name must be a capital letter!\n";
        }
        if (!infoHealingProperties) {
            errorFlag = true;
            errorHealingProperties.innerHTML = "This cannot be empty!";
            errorHealingProperties.classList.replace("d-none", "d-block");
            // errorHealingProperties.hidden=false;
            dialogMessage += "You cant skip the Healing Properties!\n";
        }

        if (!infoTypeOfMeal) {
            errorFlag = true;
            errorTypeOfMeal.innerHTML = "This must be selected!";
            errorTypeOfMeal.classList.replace("d-none", "d-block");
            // errorTypeOfMeal.hidden=false;
            dialogMessage += "The type of meal must be selected!\n";
        }
        if (!infoChef) {
            errorFlag = true;
            errorChef.innerHTML = "This must be selected!";
            errorChef.classList.replace("d-none", "d-block");
            // errorChef.hidden=false;
            dialogMessage += "The chef must be selected!\n";
        }

        if (!infoFoodCriticReview) {

            errorFlag = true;
            errorDishReview.innerHTML = "This cannot be empty";
            errorDishReview.classList.replace("d-none", "d-block");
            // errorDishReview.hidden=false;
            dialogMessage += "The food critic review can't be empty!\n";
        } else if (!Number.isFinite(infoFoodCriticReviewNumber) || infoFoodCriticReviewNumber < 0 || infoFoodCriticReviewNumber > 1000) {
            errorFlag = true;
            //TODO comprobar si era esta tambien la comprobacion pa la review
            errorDishReview.innerHTML = "The review must be between 0 and 1000, with at most two decimal places";
            errorDishReview.classList.replace("d-none", "d-block");
            // errorDishReview.hidden=false;
            dialogMessage += "The review must be between 0 and 1000, with at most two decimal places!\n";
        }


        if (!infoDishPrice) {
            errorFlag = true;
            errorDishPrice.innerHTML = "This cannot be empty";
            errorDishPrice.classList.replace("d-none", "d-block");
            // errorDishPrice.hidden=false;
            dialogMessage += "The dish price can't be empty!\n";
        } else if (!Number.isFinite(infoDishPriceNumber) || infoDishPriceNumber < 0 || infoDishPriceNumber > 1000) {
            errorFlag = true;
            errorDishPrice.innerHTML = "The price must be between 0 and 1000, with at most two decimal places";
            errorDishPrice.classList.replace("d-none", "d-block");
            // errorDishPrice.hidden=false;
            dialogMessage += "The price must be between 0 and 1000, with at most two decimal places\n";
        }

        if (!infoDishDescription) {
            errorFlag = true;
            errorDescription.innerHTML = "This cannot be empty";
            errorDescription.classList.replace("d-none", "d-block");
            // errorDescription.hidden=false;
            dialogMessage += "The description can't be empty!\n";
        }

        if (!document.getElementById("newDishImage").files.length) {
            errorFlag = true;
            errorImage.innerHTML = "Please select an image";
            errorImage.classList.replace("d-none", "d-block");
            // errorImage.hidden=false;
            dialogMessage += "Select an image!\n";
        }

        if (!errorFlag) {
            let endpoint;
            console.log("HOLAA")
            console.log(document.getElementById("formMode").getAttribute("value"));

            if (document.getElementById("formMode").getAttribute("value") === "edit") {
                console.log(document.getElementById("dishId").getAttribute("value"));
                endpoint = `/edit_dish/${document.getElementById("dishId").getAttribute("value")}`;
            } else {
                endpoint = "/new_dish";
            }

            const confirm = window.confirm("Seguro que quieres añadir el plato?");
            if (confirm) {
                const response = await fetch(endpoint, {
                    method: "POST",
                    body: formData
                });


                var dishData = await response.json();

                //To remove the pending image (on the pending folder) if the dish was created successfully
                if (response.ok) {
                    const cleanupResponse = await fetch('/remove-pending-image');
                    if (!cleanupResponse.ok) {
                        console.error('Could not remove pending images.');
                    }
                    alert("Plato insertado correctamente!");
                    //Relocates to INDEX if everything's ok from ajax (No need to touch router for this)
                    window.location.href = "/";


                } else {
                    if (dishData.dishErrorMessage !== '') {
                        errorName.innerHTML = 'This dish name already exists!';
                        // errorName.hidden = false;
                        errorName.classList.replace("d-none", "d-block");

                    }
                }
                console.log(response.status);
                console.log(response.ok);


                console.log("Llega hasta aqui");
                console.log(dishData);
            }


        } else {
            alert(dialogMessage);
        }





    });

});
