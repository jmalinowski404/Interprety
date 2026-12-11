export const formatPrice = (value: number) => {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN'
    }).format(value);
};

export const htmlToText = (html: string) => {
    return new DOMParser().parseFromString(html, 'text/html').body.textContent ?? "";
};