(() => {
    let isCarouselAdded = false;
    let isDown = false;
    let startX;
    let scrollLeft;
    const API_URL = 'https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json'
    const CAROUSEL_CLASS = 'test-carousel';

    const init = () => {
        if (window.location.pathname !== '/') {
            console.log('wrong page');
            return;
        }

        setInterval(() => {
            const isOnHomepage = window.location.pathname === '/';
            if (isOnHomepage && !isCarouselAdded) {
                addCarousel();
            } else if (!isOnHomepage && isCarouselAdded) {
                removeCarousel();
            }
        }, 500);
    };

    const existingCarousel = document.querySelector('.' + CAROUSEL_CLASS);
    if (existingCarousel) {
        existingCarousel.remove();
        isCarouselAdded = false;
        console.log('Existing carousel removed before re-execution');
    }

    const addCarousel = async () => {
        if (document.querySelector('.' + CAROUSEL_CLASS)) return;

        const products = await getProducts();
        const favorites = JSON.parse(localStorage.getItem('favoriteProducts')) || [];
        if (!products) {
            console.log('Products could not be fetched.');
            return;
        }
        
        const productCardsHTML = products.map(product => {
            let priceHTML = `
                <div class="price-final">
                    <strong>${product.price.toFixed(2)} TL</strong>
                </div>
            `;

            const isFavorite = favorites.includes(product.id);
            const favoriteClass = isFavorite ? 'is-favorite' : '';
            const heartIcon = isFavorite ? '♥' : '♡';
            
            if (product.price < product.original_price) {
                const discount = Math.round(((product.original_price - product.price) / product.original_price) * 100);
                priceHTML = `
                    <div class="original-price-container">
                        <span class="old-price">${product.original_price.toFixed(2)} TL</span>
                        <span class="discount">%${discount}</span>
                    </div>
                    <div class="discounted-price">
                        <strong>${product.price.toFixed(2)} TL</strong>
                    </div>
                `;
            }

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-badge">EN ÇOK SATAN</div>
                
                <a href="${product.url}" target="_blank" class="product-card__anchor">
                    <figure class="product-card__img">
                        <img src="${product.img}" alt="${product.name}" draggable="false">
                    </figure>
                </a>
                
                <div class="product-card__content">
                    <h2 class="product-card__brand">
                        <b>${product.brand}</b> - ${product.name}
                    </h2>

                    <div class="price-container">
                        ${priceHTML}
                    </div>
                </div>
                
                <button class="add-to-cart-btn">+</button>
                <div class="wishlist-btn ${favoriteClass}">${heartIcon}</div>
            </div>
        `;
        
        }).join('');


        const newCarouselHTML = `
        <div class="${CAROUSEL_CLASS}">
            <div class="carousel-title">
                <h2>Beğenebileceğinizi düşündüklerimiz</h2>
            </div>
            <div class="product-list">
                ${productCardsHTML}
            </div>

            <button class="arrow prev-arrow">&lt;</button>
            <button class="arrow next-arrow">&gt;</button>
        </div>
        `;

        const targetElement = document.querySelector('.Section2A');
        if(targetElement) {
            const tempWrapper = document.createElement('div');
            tempWrapper.innerHTML = newCarouselHTML.trim();
            const newElement = tempWrapper.firstChild;
            targetElement.parentNode.insertBefore(newElement, targetElement);
            isCarouselAdded = true;
            buildCSS();
            setEvents();
        }
        else {
            console.log('Target element not found');
        }
    };

    const removeCarousel = () => {
        const carousel = document.querySelector('.' + CAROUSEL_CLASS);
        if (carousel) {
            carousel.remove();
            isCarouselAdded = false;
            console.log('Removed carousel');
        }
    };

    const getProducts = async () => {
        const cachedProducts = localStorage.getItem('cached_products');
        if (cachedProducts) {
            return JSON.parse(cachedProducts);
        }
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP Hatası! Durum: ${response.status}`);
            }   
            const products = await response.json();
            localStorage.setItem('cached_products', JSON.stringify(products));
            return products;
        } catch (error) {
            console.error("Ürün verisi çekilirken bir hata oluştu:", error);
            return null;
        }
    };

    const setEvents = () => {
        const productList = document.querySelector(`.${CAROUSEL_CLASS} .product-list`);
        if (!productList) return;
    
        productList.addEventListener('mousedown', (e) => {
            isDown = true;
            productList.classList.add('active');
            startX = e.pageX - productList.offsetLeft;
            scrollLeft = productList.scrollLeft;
        });
    
        productList.addEventListener('mouseleave', () => {
            isDown = false;
            productList.classList.remove('active');
        });
    
        productList.addEventListener('mouseup', () => {
            isDown = false;
            productList.classList.remove('active');
        });
    
        productList.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - productList.offsetLeft;
            const walk = (x - startX) * 2;
            productList.scrollLeft = scrollLeft - walk;
        });

        productList.addEventListener('click', (e) => {
            if (e.target.matches('.wishlist-btn')) {
                const button = e.target;
                const card = button.closest('.product-card');
                if (!card) return;
    
                const productId = parseInt(card.dataset.id);
                let favorites = JSON.parse(localStorage.getItem('favoriteProducts')) || [];
    
                if (favorites.includes(productId)) {
                    favorites = favorites.filter(id => id !== productId);
                    button.classList.remove('is-favorite');
                    button.innerHTML = '♡';
                } else {
                    favorites.push(productId);
                    button.classList.add('is-favorite');
                    button.innerHTML = '♥';
                }
                localStorage.setItem('favoriteProducts', JSON.stringify(favorites));
            }
        });

        const prevArrow = document.querySelector(`.${CAROUSEL_CLASS} .prev-arrow`);
        const nextArrow = document.querySelector(`.${CAROUSEL_CLASS} .next-arrow`);
        
        if (prevArrow) {
            prevArrow.addEventListener('click', () => {
                const scrollAmount = 320;
                productList.scrollBy({
                    left: -scrollAmount,
                    behavior: 'smooth'
                });
            });
        }
        
        if (nextArrow) {
            nextArrow.addEventListener('click', () => {
                const scrollAmount = 320;
                productList.scrollBy({
                    left: scrollAmount,
                    behavior: 'smooth'
                });
            });
        }
    };

    const buildCSS = () => {
        if (document.getElementById('test-carousel-css')) return;

        const css = `
        .test-carousel {
            width: 100%;
            max-width: 1320px;
            margin: 0 auto;
            position: relative;
            box-sizing: border-box; 
            overflow: hidden; 
        }
        .test-carousel .carousel-title {
            padding: 20px 0 8px 20px;
        }
        .test-carousel .carousel-title h2 {
            font-family: 'Quicksand', SemiBold;
            font-weight: 600;
            font-size: 24px;
            color: #2B2F33;
            text-align: left;
            margin: 0;     
            padding: 0;    
            text-indent: 0;
        }
        .test-carousel .product-list {
            display: flex;
            overflow-x: auto;
            padding: 20px;
            scrollbar-width: none; 
        }
        .test-carousel .product-list::-webkit-scrollbar {
           display: none;
        }
        .${CAROUSEL_CLASS} .arrow {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            width: 40px;
            height: 40px;
            background-color: #FFFFFF;
            border-radius: 50%;
            border: 1px solid #e0e0e0;
            cursor: pointer;
            z-index: 10;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            font-weight: bold;
            color: #333;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .${CAROUSEL_CLASS} .prev-arrow {
            left: 10px;
        }

        .${CAROUSEL_CLASS} .next-arrow {
            right: 10px;
        }

        .${CAROUSEL_CLASS} .product-list.active {
            cursor: grabbing;
            cursor: -webkit-grabbing;
        }
        .product-card {
            width: 299px;
            min-height: 400px;
            aspect-ratio: 297/203;
            background-color: #ffffff;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            margin-right: 16px;
            flex-shrink: 0;
            position: relative;
            display: flex;
            flex-direction: column;
            padding: 12px;
            box-sizing: border-box;
            user-select: none;
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .product-card:hover {
            border-color:rgb(68, 68, 68);
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }

        .product-card__anchor {
            text-decoration: none;
            color: #2B2F33;
            display: flex;
            flex-direction: column;
            flex-grow: 1;
        }

        .product-card__img {
            height: 203px;
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 0 12px 0;
            overflow: hidden;
        }

        .product-card__img img {
            max-width: 100%;
            max-height: 100%;
            width: auto;
            height: auto;
            pointer-events: none;
        }

        .product-card__content {
            text-align: left;
            flex-grow: 1;
        }

        .product-card__brand {
            font-family: 'Quicksand', sans-serif;
            font-size: 14px;
            font-weight: 500;
            height: 42px;
            overflow: hidden;
            margin: 0;
        }

        .product-badge {
            position: absolute;
            top: 8px;
            left: 8px;
            background: rgb(0, 140, 212);
            color: white;
            font-size: 8px;
            font-weight: bold;
            z-index: 10;
            width: 40px; 
            height: 40px; 
            border-radius: 50%; 
            display: flex;     
            align-items: center; 
            justify-content: center; 
            text-align: center;
            line-height: 1.2;  
            padding: 2px; 
            box-sizing: border-box; 
        }
        .wishlist-btn {
            position: absolute;
            top: 12px;
            right: 12px;
            width: 32px;
            height: 32px;
            color: #ccc;
            z-index: 5;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 15px;
            border-radius: 50%;
            background-color: rgba(255, 255, 255, 0.8);
            transition: color 0.2s ease, background-color 0.2s ease;
        }
        .wishlist-btn:hover {
            background-color: #f0f0f0;
        }

        .wishlist-btn.is-favorite {
            color: #FFA500;
            font-weight: bold;
        }
        .add-to-cart-btn {
            position: absolute;
            bottom: 12px;
            right: 12px;
            width: 40px;
            height: 40px;
            background-color:rgb(255, 255, 255);
            color: #007bff;
            border-radius: 50%;
            font-size: 24px;
            font-weight: bold;
            cursor: pointer;
            z-index: 10;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            transition: background-color 0.2s ease, color 0.2s ease;
        }
        .add-to-cart-btn:hover {
            background-color: #007bff;
            color: #FFFFFF;
        }
        .price-container {
            font-family: 'Quicksand', sans-serif;
            text-align: left;
            position: absolute;
            bottom: 12px;
            left: 12px;
        }
        .discounted-price {
            color: #2E8B57;
            font-size: 16px;
            font-weight: 700;
        }
        .price-final {
            font-weight: 700;
            font-size: 16px;
            color: #2B2F33;
        }
        .discount {
            background-color: #2E8B57;
            color: white;
            padding: 3px 10px;
            border-radius: 16px;
            font-size: 13px;
            font-weight: 700;
            margin-left: 8px;
        }
        .old-price {
            text-decoration: line-through;
            color: #888;
        }
    `;
        const styleElement = document.createElement('style');
        styleElement.id = 'test-carousel-css';
        styleElement.innerHTML = css;
        document.head.appendChild(styleElement);
    }

    init();
})();