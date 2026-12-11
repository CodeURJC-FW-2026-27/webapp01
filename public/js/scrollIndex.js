let page= 1;
let hasMore=true;
let typeFilter;

document.addEventListener('DOMContentLoaded', () => {
   // 
  const  loadMoreElement = document.getElementById('loadMoreElement');
  // The div with all the dishes, we will append the new dishes to this div when the user scrolls down
  const dishesElements = document.getElementById('dishes');


  const observer = new IntersectionObserver(async (entry) => {
         const responseHasMore = await fetch(`/indexHasMore?page=${page}`);
         const jsonHasMore = await responseHasMore.json();
         hasMore = jsonHasMore.hasMore;
         
        if (!entry.isIntersecting || !hasMore) {
            
           page++;
           const responseDishes = await fetch(`/scrollIndex?page=${page}`);
           const dishesHTHML = await responseDishes.text();

           dishesElements.innerHTML(dishesHTHML);
        }

   });

   // THis is the centinel point of the observer, it will observe the loadMoreElement and when it is in the viewport, it will trigger the callback function 
   observer.observe(loadMoreElement);
});

