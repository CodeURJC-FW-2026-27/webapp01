//TODO Procesar bien la info del json response porque da error aqui creo
document.addEventListener('DOMContentLoaded', () => {
    var formulario= document.getElementById("productForm");
    formulario.addEventListener('submit', async (event)=>{//Careful with the async
        event.preventDefault();

        const formData= new FormData(event.target);

        const response= await fetch("/new_dish",{
            method:"POST",
            body: new URLSearchParams(formData)
        });

        var dishData=await response.json();
        console.log(dishData);

    


    });
    
});
