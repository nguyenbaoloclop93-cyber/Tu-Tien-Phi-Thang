import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCssColor,compositeRgba,contrastRatio,requiredTextContrast} from '../qa/r19-contrast-browser.js';

test('contrast endpoints and near-threshold gray use unrounded sRGB luminance',()=>{
 assert.equal(contrastRatio([0,0,0],[255,255,255]),21);assert.equal(contrastRatio([80,80,80],[80,80,80]),1);
 assert(contrastRatio([119,119,119],[255,255,255])<4.5);assert(contrastRatio([118,118,118],[255,255,255])>4.5);
});
test('transparent backgrounds retain the real ancestor and alpha layers compose in paint order',()=>{
 const white=[255,255,255,1],black=[0,0,0,1];assert.deepEqual(compositeRgba([0,0,0,0],white),white);
 assert.deepEqual(compositeRgba([0,0,0,.5],white),[127.5,127.5,127.5,1]);assert.deepEqual(compositeRgba(white,black),white);
 assert(contrastRatio(black,compositeRgba([0,0,0,.5],white))>5);
});
test('computed rgb and color-mix sRGB forms are supported while unknown color spaces remain unmeasured',()=>{
 assert.deepEqual(parseCssColor('rgb(255, 0, 128)'),[255,0,128,1]);assert.deepEqual(parseCssColor('rgba(0, 0, 0, 0.5)'),[0,0,0,.5]);
 assert.deepEqual(parseCssColor('rgb(100% 0% 50% / 50%)'),[255,0,127.5,.5]);assert.deepEqual(parseCssColor('color(srgb 1 0 .5 / .5)'),[255,0,127.5,.5]);
 assert.equal(parseCssColor('oklch(.5 .2 120)'),null);assert.equal(parseCssColor('color(display-p3 1 0 0)'),null);
});
test('large text thresholds distinguish size and bold weight at their exact boundaries',()=>{
 assert.equal(requiredTextContrast(24,400),3);assert.equal(requiredTextContrast(23.99,400),4.5);assert.equal(requiredTextContrast(56/3,700),3);assert.equal(requiredTextContrast(56/3,600),4.5);
});
