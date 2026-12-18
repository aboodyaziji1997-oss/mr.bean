import { useMemo, useState } from 'react';
import {
  BRANCHES,
  BranchId,
  formatPriceSYP,
  MENU_ITEMS,
  MenuItem,
} from '../data/branches';

export interface OrderItem {
  key: string;
  item: MenuItem;
  size: 'regular' | 'large';
  unitPrice: number;
  qty: number;
  note?: string;
}

interface MenuViewProps {
  activeBranch: BranchId;
  favorites: string[];
  onSwitchBranch: (id: BranchId) => void;
  onToggleFavorite: (itemId: string) => void;
  onAddToOrder: (orderItem: Omit<OrderItem, 'key' | 'qty'>) => void;
  onBackToBranches: () => void;
}

export function MenuView({
  activeBranch,
  favorites,
  onSwitchBranch,
  onToggleFavorite,
  onAddToOrder,
  onBackToBranches,
}: MenuViewProps) {
  const branch = BRANCHES[activeBranch];
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [selectedSize, setSelectedSize] = useState<'regular' | 'large'>('regular');
  const [itemNote, setItemNote] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Reset category if switching branches and category doesn't exist in target branch
  const handleBranchSwitch = (id: BranchId) => {
    onSwitchBranch(id);
    const nextCats = BRANCHES[id].categories.map((c) => c.id);
    if (!nextCats.includes(selectedCategory)) {
      setSelectedCategory('all');
    }
  };

  const branchItems = useMemo(() => {
    return MENU_ITEMS.filter(
      (item) => item.branchScope === 'both' || item.branchScope === activeBranch
    );
  }, [activeBranch]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return branchItems.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (showFavoritesOnly && !favorites.includes(item.id)) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.englishName} ${item.description}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [branchItems, selectedCategory, showFavoritesOnly, favorites, searchQuery]);

  const openItemSheet = (item: MenuItem) => {
    setActiveItem(item);
    setSelectedSize('regular');
    setItemNote('');
  };

  const handleConfirmAdd = () => {
    if (!activeItem) return;
    const unitPrice =
      selectedSize === 'large' && activeItem.largePrice
        ? activeItem.largePrice
        : activeItem.price;
    onAddToOrder({
      item: activeItem,
      size: selectedSize,
      unitPrice,
      note: itemNote.trim() || undefined,
    });
    setActiveItem(null);
  };

  const featuredItems = useMemo(
    () => branchItems.filter((item) => item.featured && item.image),
    [branchItems]
  );

  return (
    <div className="flex flex-col gap-section">
      {/* Page heading & Branch Switcher */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface">
              {branch.menuHeadline}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {branch.menuSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToBranches}
            className="hidden lg:inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs min-h-[40px] font-label text-label-sm text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              location_on
            </span>
            <span>عرض الخريطة</span>
          </button>
        </div>

        {/* Branch Switcher Segmented Control */}
        <div
          className="grid grid-cols-2 gap-gutter-xs p-1 rounded-full bg-light-surface-container border border-light-outline-variant max-w-md"
          role="group"
          aria-label="اختيار الفرع"
        >
          {(['azar', 'corniche'] as BranchId[]).map((id) => {
            const isActive = activeBranch === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleBranchSwitch(id)}
                className={`rounded-full px-gutter-md py-gutter-xs min-h-[38px] font-label text-label-sm transition-colors duration-150 cursor-pointer whitespace-nowrap truncate ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {BRANCHES[id].shortName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Favorites Filter */}
      <section className="flex items-center gap-gutter-sm" aria-label="بحث في القائمة">
        <div className="relative flex-1 min-w-0">
          <span
            className="material-symbols-outlined text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-lg"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن قهوة، موهيتو، كريب..."
            className="w-full rounded-full bg-light-surface-container-lowest border border-light-outline-variant pr-10 pl-4 py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none transition-colors"
          />
        </div>
        <button
          type="button"
          aria-pressed={showFavoritesOnly}
          aria-label="إظهار المفضلة فقط"
          onClick={() => setShowFavoritesOnly((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-gutter-xs rounded-full border px-gutter-md min-h-[44px] font-label text-label-sm transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap ${
            showFavoritesOnly
              ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
          }`}
        >
          <span
            className={`material-symbols-outlined text-base ${
              showFavoritesOnly ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            favorite
          </span>
          <span className="hidden sm:inline">المفضلة</span>
        </button>
      </section>

      {/* Featured Photography Showcase (only when browsing All without search) */}
      {selectedCategory === 'all' && !searchQuery && !showFavoritesOnly && featuredItems.length > 0 && (
        <section aria-label="أصناف مميزة" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">
              مختارات {branch.shortName}
            </h2>
            <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {branch.itemCountLabel}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {featuredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openItemSheet(item)}
                className="group text-right rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col hover:border-light-primary transition-colors duration-150 cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full bg-light-surface-container-low overflow-hidden">
                  {!failedImages[item.id] && item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-light-surface-container text-light-primary">
                      <span className="material-symbols-outlined text-4xl" aria-hidden="true">
                        {item.fallbackIcon}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-gutter-md flex flex-col gap-gutter-xs w-full">
                  <div className="flex items-start justify-between gap-gutter-xs">
                    <h3 className="font-title text-title-md text-light-on-surface line-clamp-1">
                      {item.name}
                    </h3>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between pt-gutter-xs mt-auto w-full">
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatPriceSYP(item.price)}
                    </span>
                    <span className="font-label text-label-sm text-light-secondary">
                      إضافة +
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Category Filter Rail */}
      <section aria-label="تصنيفات القائمة" className="-mx-page-margin px-page-margin lg:mx-0 lg:px-0">
        <div className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar pb-1">
          {branch.categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-gutter-xs rounded-full border px-gutter-md py-gutter-xs min-h-[38px] font-label text-label-sm transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary'
                }`}
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  {cat.icon}
                </span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu Items List */}
      <section aria-label="الأصناف المتوفرة" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">
            {showFavoritesOnly ? 'الأصناف المفضلة' : 'جميع الأصناف'}
          </h2>
          <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
            {filteredItems.length} صنف
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-3xl text-light-outline"
              aria-hidden="true"
            >
              search_off
            </span>
            <p className="font-title text-title-md text-light-on-surface">
              لم نجد أصنافاً مطابقة
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              جرّب تعديل كلمة البحث أو اختيار تصنيف آخر.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setShowFavoritesOnly(false);
              }}
              className="mt-1 rounded-full border border-light-outline-variant px-gutter-lg py-gutter-xs min-h-[38px] font-label text-label-sm text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
            {filteredItems.map((item) => {
              const isFav = favorites.includes(item.id);
              const showImg = item.image && !failedImages[item.id];
              return (
                <article
                  key={item.id}
                  className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-start gap-gutter-md hover:border-light-primary/60 transition-colors duration-150"
                >
                  {/* Thumbnail or clean typographic icon box */}
                  <button
                    type="button"
                    onClick={() => openItemSheet(item)}
                    className="w-20 h-20 rounded-sm bg-light-surface-container-low overflow-hidden shrink-0 flex items-center justify-center cursor-pointer"
                    aria-label={`عرض تفاصيل ${item.name}`}
                  >
                    {showImg ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span
                        className="material-symbols-outlined text-2xl text-light-primary"
                        aria-hidden="true"
                      >
                        {item.fallbackIcon}
                      </span>
                    )}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => openItemSheet(item)}
                        className="text-right min-w-0 cursor-pointer"
                      >
                        <h3 className="font-title text-title-md text-light-on-surface leading-snug truncate">
                          {item.name}
                        </h3>
                        <span className="font-body text-label-sm text-light-outline block truncate">
                          {item.englishName}
                          {item.tags?.[0] ? ` · ${item.tags[0]}` : ''}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(item.id)}
                        aria-label={
                          isFav
                            ? `إزالة ${item.name} من المفضلة`
                            : `إضافة ${item.name} إلى المفضلة`
                        }
                        aria-pressed={isFav}
                        className={`p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 ${
                          isFav
                            ? 'text-light-secondary bg-light-secondary-container/25'
                            : 'text-light-outline hover:text-light-secondary hover:bg-light-surface-container-low'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-lg ${
                            isFav ? 'material-symbols-filled' : ''
                          }`}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>

                    <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        {formatPriceSYP(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => openItemSheet(item)}
                        className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-gutter-md py-1 min-h-[34px] font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>اختر</span>
                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                          add
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Item Detail Sheet / Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-40 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-sheet-title"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="w-full max-w-md bg-light-surface-container-lowest rounded-t-lg sm:rounded-lg border border-light-outline-variant overflow-hidden animate-sheet-in flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Optional hero photo */}
            {activeItem.image && !failedImages[activeItem.id] && (
              <div className="relative h-48 w-full bg-light-surface-container-low">
                <img
                  src={activeItem.image}
                  alt={activeItem.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="إغلاق"
                  className="absolute top-3 left-3 w-9 h-9 rounded-full bg-light-surface-container-lowest/90 text-light-on-surface flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            )}

            <div className="p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h3
                    id="item-sheet-title"
                    className="font-headline text-headline-md text-light-on-surface"
                  >
                    {activeItem.name}
                  </h3>
                  <p className="font-body text-body-md text-light-outline">
                    {activeItem.englishName}
                  </p>
                </div>
                {(!activeItem.image || failedImages[activeItem.id]) && (
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    aria-label="إغلاق"
                    className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </div>

              <p className="font-body text-body-md text-light-on-surface-variant">
                {activeItem.description}
              </p>

              {/* Size Selector */}
              {activeItem.largePrice && (
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    الحجم
                  </span>
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <button
                      type="button"
                      aria-pressed={selectedSize === 'regular'}
                      onClick={() => setSelectedSize('regular')}
                      className={`rounded-sm border p-gutter-md flex items-center justify-between transition-colors cursor-pointer ${
                        selectedSize === 'regular'
                          ? 'border-light-primary bg-light-surface-container-low text-light-primary'
                          : 'border-light-outline-variant text-light-on-surface-variant'
                      }`}
                    >
                      <span className="font-label text-label-lg">عادي</span>
                      <span className="font-mono text-mono-md tabular-nums">
                        {formatPriceSYP(activeItem.price)}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={selectedSize === 'large'}
                      onClick={() => setSelectedSize('large')}
                      className={`rounded-sm border p-gutter-md flex items-center justify-between transition-colors cursor-pointer ${
                        selectedSize === 'large'
                          ? 'border-light-primary bg-light-surface-container-low text-light-primary'
                          : 'border-light-outline-variant text-light-on-surface-variant'
                      }`}
                    >
                      <span className="font-label text-label-lg">كبير</span>
                      <span className="font-mono text-mono-md tabular-nums">
                        {formatPriceSYP(activeItem.largePrice)}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Optional note */}
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="item-note-input"
                  className="font-label text-label-sm text-light-on-surface"
                >
                  ملاحظات للباريستا (اختياري)
                </label>
                <input
                  id="item-note-input"
                  type="text"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="مثال: سكر أقل، حليب لوز، ثلج إضافي..."
                  className="w-full rounded-sm bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="w-full rounded-full bg-light-primary text-light-on-primary py-gutter-md px-gutter-lg min-h-[48px] font-label text-label-lg flex items-center justify-between hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <span>إضافة إلى قائمة الطلب</span>
                <span className="font-mono text-mono-md tabular-nums">
                  {formatPriceSYP(
                    selectedSize === 'large' && activeItem.largePrice
                      ? activeItem.largePrice
                      : activeItem.price
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
