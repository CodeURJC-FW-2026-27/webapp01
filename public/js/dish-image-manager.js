
  function removeImage(){
        const imageInput = document.getElementById('newDishImage');
        const imageAndButtonPreview = document.getElementById('imageAndButtonPreview');
        const textNotImage = document.getElementById('notImageSelected');
        
        imageAndButtonPreview.hidden=true;
        textNotImage.hidden=false;
        imageInput.value='';
    }

    async function changePrewiewImage(){
        const imageAndButtonPreview = document.getElementById('imageAndButtonPreview');
        const textNotImage = document.getElementById('notImageSelected');
        const imageInput = document.getElementById('newDishImage');
        const dishImagePreview = document.getElementById('dishImagePreview');
        
        if(imageInput.files && imageInput.files[0]){
            const savePrewiewImageResponse = await fetch(`/save-pending-image`, {
                method: 'POST',
                body: new FormData(imageInput.value)
            });

            if(savePrewiewImageResponse.ok){

                const savePrewiewImageData = await savePrewiewImageResponse.json();
                const imageUrl = URL.createObjectURL(`/pending-image/:${savePrewiewImageData.filename}`);

                dishImagePreview.src = imageUrl;    

                imageAndButtonPreview.hidden=false;
                textNotImage.hidden=true;

                
            } else {
                alert('Error previewing the image. Please try again.');
                imageInput.value = '';
                return;
            }

        } else {
            alert('No image selected. Please choose an image file.');
            imageInput.value = '';
            return;
        }

        

        
    }