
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
        const errorImage = document.getElementById('newdishImageErrorLabel');

        
        if(imageInput.files && imageInput.files[0]){

        const formData = new FormData();
        formData.append('dishImage', imageInput.files[0]);

        const response = await fetch('/save-pending-image', {
            method: 'POST',
            body: formData
        });

            if(response.ok){

                const savePrewiewImageData = await response.json();
                
                try {
                    dishImagePreview.src = `/pending-image/${savePrewiewImageData.filename}`;  
                }catch (error) {
                    console.error('Error setting image preview:', error);
                    alert('Error previewing the image. Please try again.');
                    imageInput.value = '';
                    return;
                }
                 
                errorImage.hidden = true;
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