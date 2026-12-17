//TODO Procesar bien la info del json response porque da error aqui creo
document.addEventListener('DOMContentLoaded', () => {
    var formulario = document.getElementById("productForm");
    formulario.addEventListener('submit', async (event) => {//Careful with the async
        event.preventDefault();

        const formData = new FormData(event.target);
        let errorFlag = false;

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

        let infoDishPriceNumber=parseFloat(infoDishPrice);
        let infoDishDescription = document.getElementById("newdishDescription").value.trim();
        //--------------------
        
        //--------------------
        //Form ErrorLabels:
        let errorName = document.getElementById("newDishNameErrorLabel");
        errorName.classList.replace("d-block", "d-none");

        let errorHealingProperties = document.getElementById("newDishHealingPropertiesErrorLabel");
        errorHealingProperties.classList.replace("d-block", "d-none");

        let errorTypeOfMeal = document.getElementById("newdishTypeofMealErrorLabel");
        errorTypeOfMeal.classList.replace("d-block", "d-none");

        let errorChef = document.getElementById("newdishChefErrorLabel");
        errorChef.classList.replace("d-block", "d-none");

        let errorDishReview = document.getElementById("newdishReviewErrorLabel");
        errorDishReview.classList.replace("d-block", "d-none");

        let errorDishPrice = document.getElementById("newdishPriceErrorLabel");
        errorDishPrice.classList.replace("d-block", "d-none");

        let errorDescription = document.getElementById("newdishDescriptionErrorLabel");
        errorDescription.classList.replace("d-block", "d-none");
        //----------------------


        if (!infoName) {
            errorFlag = true;
            errorName.innerHTML = "This cannot be empty!";
            errorName.classList.replace("d-none", "d-block");
        } else if (infoName[0].toUpperCase() !== infoName[0]) {
            errorFlag = true;
            errorName.innerHTML = "The first letter must be a capital letter!";
            errorName.classList.replace("d-none", "d-block");

        }
        if (!infoHealingProperties) {
            errorFlag = true;
            errorHealingProperties.innerHTML = "This cannot be empty!";
            errorHealingProperties.classList.replace("d-none", "d-block");
        }
        if (!infoTypeOfMeal) {
            errorFlag = true;
            errorTypeOfMeal.innerHTML = "This must be selected!";
            errorTypeOfMeal.classList.replace("d-none", "d-block");
        }
        if (!infoChef) {
            errorFlag = true;
            errorChef.innerHTML = "This must be selected!";
            errorChef.classList.replace("d-none", "d-block");
        }

        if (!infoFoodCriticReview) {
            errorFlag = true;
            errorDishReview.innerHTML = "This cannot be empty";
            errorDishReview.classList.replace("d-none", "d-block");
        } else if (!Number.isFinite(infoFoodCriticReviewNumber) || infoFoodCriticReviewNumber < 0 || infoFoodCriticReviewNumber > 1000) {
            errorFlag = true;
            errorDishReview.innerHTML = "The price must be between 0 and 1000, with at most two decimal places";
            errorDishReview.classList.replace("d-none", "d-block");
        }

        if (!infoDishPrice) {
            errorFlag = true;
            errorDishPrice.innerHTML = "This cannot be empty";
            errorDishPrice.classList.replace("d-none", "d-block");
        } else if (!Number.isFinite(infoDishPriceNumber) || infoDishPriceNumber < 0 || infoDishPriceNumber > 1000) {
            errorFlag = true;
            errorDishReview.innerHTML = "The price must be between 0 and 1000, with at most two decimal places";
            errorDishReview.classList.replace("d-none", "d-block");
        }

        if (!infoDishDescription) {
            errorFlag = true;
            errorDescription.innerHTML = "This cannot be empty";
            errorDescription.classList.replace("d-none", "d-block");
        }

        if (!errorFlag) {
            const response = await fetch("/new_dish", {
                method: "POST",
                body: new URLSearchParams(formData)
            });

            console.log(response.status);
            console.log(response.ok);

            var dishData = await response.json();
            console.log("Llega hasta aqui");
            console.log(dishData);
        }





    });

});
