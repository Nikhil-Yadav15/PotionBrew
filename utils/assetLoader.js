
export function preloadAssets() {
    const imagePromises = [];
    
    Object.values(INGREDIENTS).forEach(ingredient => {
      const img = new Image();
      img.src = ingredient.image;
      imagePromises.push(new Promise(resolve => {
        img.onload = resolve;
        img.onerror = resolve; 
      }));
    });
    
    return Promise.all(imagePromises);
  }
  