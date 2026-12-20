async function deleteDish(dishId) {
    if (!confirm('Delete this dish?')) {
        return;
    }

    const spinner = document.getElementById('dish-spinner');

    spinner.hidden = false;

    try {
        const url = `/delete_dish?dishId=${encodeURIComponent(dishId)}`
        const response = await fetch(url,
            { method: 'POST' }
        );

        if (response.ok) {
            alert("Dish has been removed");
            window.location.href = '/';
        }
        else {
            const res = await response.json();
            alert(res.errors?.reason ?? 'The dish could not be deleted.');
            return;
        }

    } catch (error) {
        console.error(error);
        alert("An error has ocurred trying to reach the router or with json files.");
    }
    
    spinner.hidden = true;

}