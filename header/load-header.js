

document.addEventListener('DOMContentLoaded', () => {
    const placeholder = document.getElementById('header-placeholder');
    if (!placeholder) return;

    const headerSrc = placeholder.getAttribute('data-header-src') || 'header/header.html';
    const linkPrefix = placeholder.getAttribute('data-header-prefix') || '';

    const headerDir = headerSrc.includes('/')
        ? headerSrc.slice(0, headerSrc.lastIndexOf('/') + 1)
        : '';
    const headerCssHref = `${headerDir}header.css`;

    if (!document.querySelector('link[data-header-stylesheet]')) {
        const stylesheet = document.createElement('link');
        stylesheet.rel = 'stylesheet';
        stylesheet.href = headerCssHref;
        stylesheet.setAttribute('data-header-stylesheet', 'true');
        document.head.appendChild(stylesheet);
    }

    fetch(headerSrc)
        .then((response) => {
            if (!response.ok) {
                throw new Error('Não foi possível carregar o header.');
            }
            return response.text();
        })
        .then((html) => {
            placeholder.innerHTML = html;
            const visibleHeader = placeholder.querySelector('.site-header');
            if (visibleHeader) {
                const updateHeaderHeight = () => {
                    document.documentElement.style.setProperty('--site-header-height', `${visibleHeader.getBoundingClientRect().height}px`);
                };
                new ResizeObserver(updateHeaderHeight).observe(visibleHeader);
                updateHeaderHeight();
            }

            if (typeof initLanguageSwitcher === 'function') {
                initLanguageSwitcher();
            }

            const header = placeholder.closest('.site-header');
            const menuToggle = placeholder.querySelector('.menu-toggle');
            const siteNav = placeholder.querySelector('.site-nav');

            if (header && menuToggle && siteNav) {
                const closeMenu = () => {
                    header.classList.remove('is-menu-open');
                    menuToggle.setAttribute('aria-expanded', 'false');
                    menuToggle.setAttribute('aria-label', 'Abrir menu');
                };

                const openMenu = () => {
                    header.classList.add('is-menu-open');
                    menuToggle.setAttribute('aria-expanded', 'true');
                    menuToggle.setAttribute('aria-label', 'Fechar menu');
                };

                menuToggle.addEventListener('click', () => {
                    if (header.classList.contains('is-menu-open')) {
                        closeMenu();
                    } else {
                        openMenu();
                    }
                });

                siteNav.querySelectorAll('a').forEach((link) => {
                    link.addEventListener('click', () => {
                        if (window.innerWidth <= 1023) {
                            closeMenu();
                        }
                    });
                });

                document.addEventListener('click', (event) => {
                    if (!header.classList.contains('is-menu-open')) return;
                    if (header.contains(event.target)) return;
                    closeMenu();
                });

                document.addEventListener('keydown', (event) => {
                    if (event.key === 'Escape') {
                        closeMenu();
                    }
                });
            }

            const normalizePath = (value) => {
                if (!value) return '/';

                try {
                    const resolved = new URL(value, window.location.href).pathname;
                    return resolved.replace(/index\.html?$/i, '').replace(/\/$/, '') || '/';
                } catch (error) {
                    return value.replace(/index\.html?$/i, '').replace(/\/$/, '') || '/';
                }
            };

            const currentPath = normalizePath(window.location.pathname);

            placeholder.querySelectorAll('.nav-link').forEach((link) => {
                const href = link.getAttribute('href') || '';
                const normalizedHref = normalizePath(href);
                const isCurrent = normalizedHref === currentPath;

                link.classList.toggle('nav-link--highlight', isCurrent);
            });

            if (!linkPrefix) return;

            placeholder.querySelectorAll('a[href]').forEach((link) => {
                const href = link.getAttribute('href');
                if (!href || href.startsWith('#') || href.startsWith('/') || href.startsWith('../')) return;
                if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return;

                link.setAttribute('href', `${linkPrefix}${href}`);
            });
        })
        .catch((error) => {
            console.warn(error);
        });
});
