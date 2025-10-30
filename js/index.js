window.addEventListener('scroll', function () {
  const header = document.getElementById('nav_header');
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  if (scrollTop > 10) {
    header.classList.add('location');
  } else {
    header.classList.remove('location');
  }
});

// 侧边导航菜单功能
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const sidebarMenu = document.getElementById('sidebarMenu');
const overlay = document.getElementById('overlay');
const sidebarLinks = sidebarMenu.querySelectorAll('a');
const sidebarNotionDropdown = document.getElementById('sidebarNotionDropdown');
const sidebarExploreDropdown = document.getElementById('sidebarExploreDropdown');
const sidebarMoreDropdown = document.getElementById('sidebarMoreDropdown');
const dropdownToggles = document.querySelectorAll('.dropdown_toggle');
let scrollPosition = 0;

function lockBodyScroll() {
  scrollPosition = window.scrollY || document.documentElement.scrollTop || 0;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${scrollPosition}px`;
  document.body.style.width = '100%';
  document.body.style.overflow = 'hidden';
}

function unlockBodyScroll() {
  if (document.body.style.position !== 'fixed') {
    return;
  }
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';
  document.body.style.overflow = '';
  window.scrollTo(0, scrollPosition);
}

function toggleSidebar() {
  sidebarMenu.classList.toggle('open');
  overlay.classList.toggle('open');
  mobileMenuBtn.classList.toggle('active');

  if (sidebarMenu.classList.contains('open')) {
    lockBodyScroll();
  } else {
    unlockBodyScroll();
  }
}

function toggleDropdown(dropdownElement) {
  dropdownElement.classList.toggle('open');
}

mobileMenuBtn.addEventListener('click', toggleSidebar);
overlay.addEventListener('click', toggleSidebar);

// 修复：移动端点击下拉菜单标题时阻止跳转
dropdownToggles.forEach(toggle => {
  toggle.addEventListener('click', function (e) {
    // 移动端强制阻止跳转
    e.preventDefault();
    e.stopPropagation();

    const dropdown = this.closest('.sidebar_dropdown');
    if (dropdown) {
      toggleDropdown(dropdown);
    }
  });
});

// 确保子菜单项可以正常跳转
const sidebarSubMenuLinks = sidebarMenu.querySelectorAll('.sidebar_dropdown_menu a');
sidebarSubMenuLinks.forEach(link => {
  link.addEventListener('click', function (e) {
    // 子菜单项正常跳转
    setTimeout(() => {
      toggleSidebar();
    }, 100);
  });
});

// 其他链接点击时关闭侧边栏
sidebarLinks.forEach(link => {
  if (!link.closest('.dropdown_toggle') && !link.closest('.sidebar_dropdown_menu')) {
    link.addEventListener('click', function (e) {
      if (sidebarMenu.classList.contains('open')) {
        setTimeout(() => {
          toggleSidebar();
        }, 100);
      }
    });
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    sidebarMenu.classList.remove('open');
    overlay.classList.remove('open');
    mobileMenuBtn.classList.remove('active');
    unlockBodyScroll();
  }

  if (transformResizeTimeout) {
    clearTimeout(transformResizeTimeout);
  }
  transformResizeTimeout = setTimeout(updateMenuTransforms, 120);
});

window.addEventListener('orientationchange', updateMenuTransforms);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sidebarMenu.classList.contains('open')) {
    toggleSidebar();
  }
});

// 下拉菜单功能
const items = document.querySelectorAll('.globalNavigation .navigation_bar .navigation_itme2 .globalNavigation_dropdownContainer');
const menus = document.querySelectorAll('.globalNavigation .navigation_bar .navigation_itme2 .globalNavigation_dropdownContainer .menu');
const buttons = document.querySelectorAll('.globalNavigation .navigation_bar .navigation_itme2 .globalNavigation_dropdownContainer .globalNavigation_link');
const chevrons = document.querySelectorAll('.globalNavigation .navigation_bar .navigation_itme2 .globalNavigation_dropdownContainer .globalNavigation_dropdownTrigger .globalNavigation_chevron');

let isMouseEventsDisabled = false;

const menuConfigs = [
  { menuIdex: 0 },  // Notion dropdown
  { menuIdex: 1 }   // Explore dropdown
];

function updateMenuTransforms() {
  items.forEach((item, index) => {
    const config = menuConfigs[index];
    if (!config) {
      return;
    }
    const offsetLeft = item.getBoundingClientRect().left;
    config.showTranform = `translateX(-${offsetLeft}px)`;
    config.hideTranform = `translateX(-${offsetLeft}px) translateY(-17px)`;

    const menu = menus[config.menuIdex];
    if (!menu) {
      return;
    }

    if (menuStates[index]) {
      menu.style.transform = config.showTranform;
    } else {
      menu.style.transform = config.hideTranform;
    }
  });
}

function Transform(user, menuConfigs, arr = ['rotate(180deg)', 'none'], array = ['none', 'rotate(180deg)']) {
  chevrons.forEach((item, index) => {
    if (user) {
      item.style.transform = '';
    } else {
      item.style.transform = menuConfigs[0] === true ? arr[index] : array[index];
    }
  });
}

const menuStates = {
  0: false,  // Notion
  1: false   // Explore
};

updateMenuTransforms();
let transformResizeTimeout = null;

function showMenu(config) {
  const menu = menus[config.menuIdex];
  menu.style.opacity = 1;
  menu.style.visibility = 'visible';
  menu.style.transform = config.showTranform;
  menu.style.pointerEvents = 'auto';
  menu.style.zIndex = 1;
  menuStates[config.menuIdex] = true;
}

function hideMenu(config) {
  const menu = menus[config.menuIdex];
  menu.style.opacity = 0;
  menu.style.visibility = 'hidden';
  menu.style.transform = config.hideTranform;
  menu.style.pointerEvents = 'none';
  menu.style.zIndex = -1;
  menuStates[config.menuIdex] = false;
}

function closeAllMenus() {
  menuConfigs.forEach(menu => {
    hideMenu(menu);
  });
}

items.forEach((item, index) => {
  const config = menuConfigs[index];
  if (config) {
    item.addEventListener('mouseenter', () => isMouseEventsDisabled == false ? showMenu(config) : '');
    item.addEventListener('mouseleave', () => isMouseEventsDisabled == false ? hideMenu(config) : '');
  }
});

buttons.forEach((item, index) => {
  const config = menuConfigs[index];
  item.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menuStates[index]) {
      if (isMouseEventsDisabled) {
        hideMenu(config);
        Transform(true, menuStates);
        isMouseEventsDisabled = false;
      } else {
        Transform(isMouseEventsDisabled, menuStates);
        isMouseEventsDisabled = true;
      }
    } else {
      closeAllMenus();
      showMenu(config);
      Transform(false, menuStates);
    }
  });
});

menus.forEach(menu => {
  menu.addEventListener('click', (e) => {
    e.stopPropagation();
  });
});

document.addEventListener('click', () => {
  menuConfigs.forEach(config => {
    if (menuStates[config.menuIdex]) {
      hideMenu(config);
      Transform(isMouseEventsDisabled, menuStates);
      isMouseEventsDisabled = false;
    }
  });
});// Collaboration option images toggle
const collaborationOptions = document.querySelectorAll('.option .item');
const collaborationImages = document.querySelectorAll('.mating_image .mating');

function setActiveCollaboration(index) {
  collaborationOptions.forEach(option => option.classList.remove('item_hover'));
  collaborationImages.forEach(image => image.classList.remove('image_hover'));

  const activeOption = collaborationOptions[index];
  const activeImage = collaborationImages[index];

  if (activeOption) {
    activeOption.classList.add('item_hover');
  }
  if (activeImage) {
    activeImage.classList.add('image_hover');
  }
}

if (collaborationOptions.length && collaborationImages.length) {
  collaborationOptions.forEach(option => {
    option.addEventListener('click', () => {
      const index = Number(option.dataset.index);
      if (!Number.isNaN(index)) {
        setActiveCollaboration(index);
      }
    });
  });
}

const languagePickerButton = document.getElementById('R1kpqbm');
const languagePickerMenu = document.getElementById('menu-notion');
const languageMenuVisibleClass = 'language-menu--visible';

if (languagePickerButton && languagePickerMenu) {
  const openLanguageMenu = () => {
    languagePickerMenu.classList.add(languageMenuVisibleClass);
    languagePickerButton.setAttribute('aria-expanded', 'true');
  };

  const closeLanguageMenu = () => {
    if (!languagePickerMenu.classList.contains(languageMenuVisibleClass)) {
      return;
    }
    languagePickerMenu.classList.remove(languageMenuVisibleClass);
    languagePickerButton.setAttribute('aria-expanded', 'false');
  };

  languagePickerButton.addEventListener('click', (event) => {
    event.stopPropagation();
    if (languagePickerMenu.classList.contains(languageMenuVisibleClass)) {
      closeLanguageMenu();
    } else {
      openLanguageMenu();
    }
  });

  document.addEventListener('click', (event) => {
    if (!languagePickerMenu.contains(event.target) && !languagePickerButton.contains(event.target)) {
      closeLanguageMenu();
    }
  });

  languagePickerMenu.addEventListener('click', (event) => {
    const listItem = event.target.closest('li');
    if (listItem) {
      closeLanguageMenu();
    }
  });
}

const cookieToggleButton = document.getElementById('Cookie');
const cookieBanner = document.querySelector('.footer_footerOuter .Cookie');
const cookieBannerVisibleClass = 'cookie-visible';

if (cookieToggleButton && cookieBanner) {
  const showCookieBanner = () => {
    cookieBanner.classList.add(cookieBannerVisibleClass);
    cookieBanner.setAttribute('aria-hidden', 'false');
  };

  const hideCookieBanner = () => {
    if (!cookieBanner.classList.contains(cookieBannerVisibleClass)) {
      return;
    }
    cookieBanner.classList.remove(cookieBannerVisibleClass);
    cookieBanner.setAttribute('aria-hidden', 'true');
  };

  cookieToggleButton.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (cookieBanner.classList.contains(cookieBannerVisibleClass)) {
      hideCookieBanner();
    } else {
      showCookieBanner();
    }
  });

  const cookieActionButtons = cookieBanner.querySelectorAll('.Button button');
  cookieActionButtons.forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      hideCookieBanner();
    });
  });
}
