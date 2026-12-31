// Единый источник размеров viewport в CSS-пикселях + DPR для canvas
export const view = {
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    w: () => window.innerWidth,
    h: () => window.innerHeight,

    // Подгоняет canvas под экран с учётом devicePixelRatio.
    // После вызова контекст уже отмасштабирован: рисуем в CSS-пикселях.
    fit(canvas) {
        canvas.width = Math.floor(window.innerWidth * this.dpr);
        canvas.height = Math.floor(window.innerHeight * this.dpr);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        return ctx;
    },
};
