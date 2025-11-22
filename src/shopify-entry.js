import React from 'react';
import { createRoot } from 'react-dom/client';
import RockiiBuilder from './RockiiBuilder';
import { defaultBeadLibrary, defaultCustomPricing } from './config/defaults';

async function onAddToCart(payload) {
  // TODO: Map payload.beadCount to variant ID using options.productVariants
  // TODO: POST to Shopify /cart/add.js
  // payload contains bead codes, chain selection, and pricing details
  console.log('Shopify add to cart stub', payload);
}

export function mountRockiiBuilder(el, options = {}) {
  const root = createRoot(el);
  root.render(
    React.createElement(RockiiBuilder, {
      beadLibrary: options.beadLibrary || defaultBeadLibrary,
      customPricing: options.customPricing || defaultCustomPricing,
      productId: options.productId,
      productVariants: options.productVariants || [],
      onAddToCart: options.onAddToCart || onAddToCart,
    })
  );
  return root;
}

if (typeof window !== 'undefined') {
  window.RockiiBuilder = { mount: mountRockiiBuilder };
}
