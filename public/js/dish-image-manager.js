
function removeImage() {
    const imageInput = document.getElementById('newDishImage');
    const previewContainer = document.getElementById('imageAndButtonPreview');
    const emptyMessage = document.getElementById('notImageSelected');

    const imageCleared = document.getElementById('imageCleared');
    if (imageCleared) imageCleared.value = 'true';

    previewContainer.hidden = true;
    emptyMessage.hidden = false;
    imageInput.value = '';
}

async function changePrewiewImage() {
    const imageInput = document.getElementById('newDishImage');
    const previewContainer = document.getElementById('imageAndButtonPreview');
    const emptyMessage = document.getElementById('notImageSelected');
    const imageFile = imageInput.files[0];
    const preview = document.getElementById('dishImagePreview');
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
            document.getElementById('clearDishImage').hidden = false;
            const imageCleared = document.getElementById('imageCleared');
            if (imageCleared) imageCleared.value = 'false';
            imageInput.classList.remove('is-invalid');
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

        const transfer = new DataTransfer();
        transfer.items.add(imageFile);
        imageInput.files = transfer.files;
        changePrewiewImage();
    });
});