import { BRANCHES, BranchId, formatPriceSYP } from '../data/branches';
import { OrderItem } from './MenuView';

interface OrderDrawerProps {
  open: boolean;
  activeBranch: BranchId;
  items: OrderItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onClear: () => void;
  onConfirmPickup: () => void;
}

export function OrderDrawer({
  open,
  activeBranch,
  items,
  onClose,
  onUpdateQty,
  onClear,
  onConfirmPickup,
}: OrderDrawerProps) {
  if (!open) return null;

  const branch = BRANCHES[activeBranch];
  const total = items.reduce((sum, entry) => sum + entry.unitPrice * entry.qty, 0);

  return (
    <div
      className="fixed inset-0 z-40 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-light-surface-container-lowest rounded-t-lg sm:rounded-lg border border-light-outline-variant animate-sheet-in flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-gutter-lg border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
          <div>
            <h2
              id="order-drawer-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              قائمة طلبك
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              الاستلام من {branch.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-gutter-lg flex-1 overflow-y-auto flex flex-col gap-gutter-md">
          {items.length === 0 ? (
            <div className="py-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-3xl text-light-outline"
                aria-hidden="true"
              >
                shopping_bag
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                قائمتك فارغة حالياً. أضف مشروباتك المفضلة من القائمة.
              </p>
            </div>
          ) : (
            items.map((entry) => (
              <div
                key={entry.key}
                className="flex items-start justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant last:border-b-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {entry.item.name}
                  </h3>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    {entry.size === 'large' ? 'حجم كبير' : 'حجم عادي'}
                    {entry.note ? ` · ${entry.note}` : ''}
                  </p>
                  <span className="font-mono text-mono-md text-light-primary tabular-nums mt-1 inline-block">
                    {formatPriceSYP(entry.unitPrice * entry.qty)}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.key, -1)}
                    aria-label="تقليل الكمية"
                    className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <span className="font-mono text-mono-md w-5 text-center tabular-nums">
                    {entry.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.key, 1)}
                    aria-label="زيادة الكمية"
                    className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface-variant">
                الإجمالي التقديري
              </span>
              <span className="font-mono text-headline-md text-light-primary tabular-nums">
                {formatPriceSYP(total)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-gutter-sm">
              <button
                type="button"
                onClick={onClear}
                className="rounded-full border border-light-outline-variant py-gutter-sm px-gutter-md min-h-[44px] font-label text-label-sm text-light-on-surface-variant hover:text-light-error hover:border-light-error transition-colors cursor-pointer"
              >
                تفريغ
              </button>
              <button
                type="button"
                onClick={onConfirmPickup}
                className="col-span-2 rounded-full bg-light-primary text-light-on-primary py-gutter-sm px-gutter-lg min-h-[44px] font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                حفظ الطلب للاستلام
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
