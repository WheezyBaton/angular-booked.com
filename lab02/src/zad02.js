"use strict";
function getProductSummary(product) {
    if ("fileSizeMB" in product) {
        var summaryDigitalProduct = {
            id: product.id,
            name: product.name,
            price: product.price,
            fileSizeMB: product.fileSizeMB,
            downloadLink: product.downloadLink,
            fileSizeKB: product.fileSizeMB * 1024,
            downloadLinkLength: product.downloadLink.length,
        };
        console.log(summaryDigitalProduct);
    }
    else if ("weightKg" in product) {
        var summaryPhysicalProduct = {
            id: product.id,
            name: product.name,
            price: product.price,
            weightKg: product.weightKg,
            dimensions: {
                X: product.dimensions.X,
                Y: product.dimensions.Y,
                Z: product.dimensions.Z,
            },
            weightG: product.weightKg * 1000,
            cubeDiamensions: product.dimensions.X * product.dimensions.Y * product.dimensions.Z,
        };
        console.log(summaryPhysicalProduct);
    }
}
// Przykład dla produktu cyfrowego
var ebook = {
    id: 1,
    name: "JavaScript Guide",
    price: 29.99,
    fileSizeMB: 15,
    downloadLink: "https://example.com/download/ebook-javascript",
};
getProductSummary(ebook);
// Przykład dla produktu fizycznego
var book = {
    id: 2,
    name: "Physical JavaScript Book",
    price: 49.99,
    weightKg: 0.7,
    dimensions: {
        X: 20,
        Y: 25,
        Z: 3,
    },
};
getProductSummary(book);
