
function removeImage() {
    const imageInput = document.getElementById('newDishImage');
    const previewContainer = document.getElementById('imageAndButtonPreview');
    const emptyMessage = document.getElementById('notImageSelected');

    // Let edit validation know that the saved image was explicitly cleared.
    const imageCleared = document.getElementById('imageCleared');
    if (imageCleared) imageCleared.value = 'true';

    previewContainer.hidden = true;
    emptyMessage.hidden = false;
    imageInput.value = '';
}

async function changePrewiewImage() {
    // The file input contains the image selected by the user or dropped onto the page.
    const imageInput = document.getElementById('newDishImage');
    // This container groups the image preview and its clear button.
    const previewContainer = document.getElementById('imageAndButtonPreview');
    // This message is shown when there is no image preview to display.
    const emptyMessage = document.getElementById('notImageSelected');
    const imageFile = imageInput.files[0];
    // This image element displays the uploaded file's temporary preview.
    const preview = document.getElementById('dishImagePreview');
    // This label displays image validation or upload errors.
    const errorImage = document.getElementById('newdishImageErrorLabel');

    if (imageInput.files && imageFile) {
        const formData = new FormData();
        formData.append('dishImage', imageFile);

        const response = await fetch('/save-pending-image', {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            const previewImageData = await response.json();
            preview.src = `/pending-image/${previewImageData.filename}`;
            // Show the X and mark the replacement image as selected again.
            // This button clears the selected file and hides the preview when clicked.
            document.getElementById('clearDishImage').hidden = false;
            // This flag lets edit validation distinguish a cleared image from the saved one.
            const imageCleared = document.getElementById('imageCleared');
            if (imageCleared) imageCleared.value = 'false';
            errorImage.hidden = true;
            previewContainer.hidden = false;
            emptyMessage.hidden = true;
        } else {
            alert('Error previewing the image. Please try again.');
            imageInput.value = '';
        }
    } else {
        alert('No image selected. Please choose an image file.');
        imageInput.value = '';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('imageDropZone');
    const imageInput = document.getElementById('newDishImage');

    // Connect file selection and drag-and-drop after the form elements exist.
    imageInput.addEventListener('change', changePrewiewImage);
    dropZone.addEventListener('dragover', (event) => {
        event.preventDefault();
        dropZone.classList.add('is-dragging');
    });
    dropZone.addEventListener('dragleave', (event) => {
        if (!dropZone.contains(event.relatedTarget)) {
            dropZone.classList.remove('is-dragging');
        }
    });
    dropZone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropZone.classList.remove('is-dragging');

        const [imageFile] = event.dataTransfer.files;
        if (!imageFile) return;

        // Put the dropped file in the Multer input so the normal upload flow handles it.
        const transfer = new DataTransfer();
        transfer.items.add(imageFile);
        imageInput.files = transfer.files;
        changePrewiewImage();
    });
});