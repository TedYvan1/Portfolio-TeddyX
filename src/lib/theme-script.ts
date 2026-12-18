/**
 * Lancé avant le premier rendu :
 * - applique le thème choisi par le visiteur, sans flash ;
 * - saute l'écran de démarrage s'il a déjà été vu dans cette session, ou si le visiteur réduit les animations.
 */
export const themeScript = `try{var d=document.documentElement,t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t;if(sessionStorage.getItem("splash")||matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.splash="skip"}catch(e){document.documentElement.dataset.splash="skip"}`;
