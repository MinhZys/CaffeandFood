import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { SearchInput } from '@/components/ui/SearchInput';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency } from '@/utils/formatters';
import { Category, MenuItem, MenuItemOption } from '@/types';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from '@/stores/useToastStore';
import { Plus, Check, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getMenuCategories, getMenuProducts } from '@/api/menu';
import { getTableByToken } from '@/api/orders';

export default function MenuPage() {
  const { token } = useParams<{ token?: string }>();
  const { setTableByToken, setTable, currentTable, addItem } = useCartStore();

  const [selectedCategory, setSelectedCategory] = useState<number>(0); // 0 = Tất cả
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Lựa chọn khi mở modal chi tiết món
  const [selectedSize, setSelectedSize] = useState<MenuItemOption | undefined>(undefined);
  const [selectedToppings, setSelectedToppings] = useState<MenuItemOption[]>([]);
  const [itemNote, setItemNote] = useState('');
  const [itemQuantity, setItemQuantity] = useState(1);

  // Tự động nhận diện bàn từ QR token
  useEffect(() => {
    if (!token) return;
    setTableByToken(token);
    getTableByToken(token)
      .then((table) => {
        setTable({
          ...table,
          status: table.status === 'OUT_OF_SERVICE' ? 'RESERVED' : table.status,
        });
        toast.success(`Đã nhận diện: ${table.name} (Tầng ${table.floor})`);
      })
      .catch(() => {
        toast.error('Mã QR không hợp lệ hoặc đã bị vô hiệu hóa.');
      });
  }, [token, setTableByToken, setTable]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMenuCategories(), getMenuProducts()])
      .then(([loadedCategories, loadedItems]) => {
        if (cancelled) return;
        setCategories(loadedCategories.filter((category) => category.active !== false));
        setMenuItems(loadedItems);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Không thể tải thực đơn từ máy chủ.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Lọc món ăn
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCategory = selectedCategory === 0 || item.categoryId === selectedCategory;
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const handleOpenItemModal = (item: MenuItem) => {
    if (!item.available) return;
    setActiveItem(item);
    setSelectedSize(item.sizes && item.sizes.length > 0 ? item.sizes[0] : undefined);
    setSelectedToppings([]);
    setItemNote('');
    setItemQuantity(1);
  };

  const handleAddToCart = () => {
    if (!activeItem) return;

    addItem(activeItem, {
      size: selectedSize,
      toppings: selectedToppings,
      note: itemNote,
      quantity: itemQuantity,
    });

    toast.success(`Đã thêm "${activeItem.name}" vào giỏ hàng!`);
    setActiveItem(null);
  };

  const toggleTopping = (topping: MenuItemOption) => {
    if (selectedToppings.some((t) => t.id === topping.id)) {
      setSelectedToppings(selectedToppings.filter((t) => t.id !== topping.id));
    } else {
      setSelectedToppings([...selectedToppings, topping]);
    }
  };

  // Tính tổng tiền món đang chọn trong modal
  const modalItemTotalPrice = useMemo(() => {
    if (!activeItem) return 0;
    const sizeDelta = selectedSize?.priceDelta || 0;
    const toppingsDelta = selectedToppings.reduce((s, t) => s + t.priceDelta, 0);
    return (activeItem.price + sizeDelta + toppingsDelta) * itemQuantity;
  }, [activeItem, selectedSize, selectedToppings, itemQuantity]);

  return (
    <div className="space-y-6">
      {/* Table Banner Notification */}
      {currentTable && (
        <div className="bg-white p-4 rounded-2xl border border-[#EDE5DA] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-espresso/60 font-medium">Bạn đang ngồi tại</span>
            <div className="text-sm md:text-base font-bold text-espresso flex items-center gap-2">
              <span>{currentTable.name}</span>
              <span className="text-xs font-normal text-espresso/60">(Tầng {currentTable.floor})</span>
            </div>
          </div>
          <Link to="/cart">
            <Button size="sm" variant="outline">
              Xem đơn bàn này
            </Button>
          </Link>
        </div>
      )}

      {/* Search Input */}
      <div>
        <SearchInput
          placeholder="Tìm cà phê muối, macchiato, croissant..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery('')}
        />
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          onClick={() => setSelectedCategory(0)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            selectedCategory === 0
              ? 'bg-terracotta text-white shadow-sm'
              : 'bg-white text-espresso/70 hover:bg-[#F2ECE3] border border-[#EDE5DA]'
          }`}
        >
          Tất cả món
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-terracotta text-white shadow-sm'
                : 'bg-white text-espresso/70 hover:bg-[#F2ECE3] border border-[#EDE5DA]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      {isLoading ? (
        <p className="py-12 text-center text-sm text-espresso/60">Đang tải thực đơn...</p>
      ) : loadError ? (
        <p role="alert" className="py-12 text-center text-sm text-red-600">{loadError}</p>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#DDD5CA]">
          <p className="text-sm font-semibold text-espresso">Không tìm thấy món ăn phù hợp</p>
          <p className="text-xs text-espresso/50 mt-1">Hãy thử tìm từ khóa khác</p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence>
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                onClick={() => handleOpenItemModal(item)}
                className={`bg-white rounded-2xl border border-[#EDE5DA] overflow-hidden flex flex-col justify-between group cursor-pointer transition-all hover:shadow-md hover:border-terracotta/40 ${
                  !item.available ? 'opacity-60 cursor-not-allowed' : ''
                }`}
              >
                {/* Image */}
                <div className="relative aspect-4/3 w-full bg-[#EAE2D7] overflow-hidden">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                  {item.isPopular && (
                    <div className="absolute top-2.5 left-2.5 bg-honey text-espresso text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                      <Sparkles className="w-3 h-3" />
                      YÊU THÍCH
                    </div>
                  )}
                  {!item.available && (
                    <div className="absolute inset-0 bg-espresso/60 backdrop-blur-xs flex items-center justify-center">
                      <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                        Tạm hết hàng
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm md:text-base text-espresso group-hover:text-terracotta transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs text-espresso/60 line-clamp-2 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#F2ECE3]">
                    <div className="font-extrabold text-sm md:text-base text-espresso">
                      {formatCurrency(item.price)}
                    </div>
                    {item.available && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenItemModal(item);
                        }}
                        className="w-8 h-8 rounded-xl bg-terracotta-light text-terracotta hover:bg-terracotta hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                        title="Thêm món"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Item Customization Modal */}
      {activeItem && (
        <Modal
          isOpen={!!activeItem}
          onClose={() => setActiveItem(null)}
          title={activeItem.name}
          description={formatCurrency(activeItem.price)}
        >
          <div className="space-y-5">
            {/* Image Preview */}
            <div className="aspect-16/9 rounded-xl overflow-hidden bg-cream">
              {activeItem.imageUrl && (
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <p className="text-xs text-espresso/70 leading-relaxed">
              {activeItem.description}
            </p>

            {/* Sizes Selection */}
            {activeItem.sizes && activeItem.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-espresso uppercase tracking-wider mb-2">
                  Chọn kích cỡ (Size)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {activeItem.sizes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                        selectedSize?.id === s.id
                          ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                          : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'
                      }`}
                    >
                      <span>{s.name}</span>
                      <span className="font-semibold text-terracotta">
                        {s.priceDelta > 0 ? `+${formatCurrency(s.priceDelta)}` : 'Tiêu chuẩn'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Toppings Selection */}
            {activeItem.toppings && activeItem.toppings.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-espresso uppercase tracking-wider mb-2">
                  Topping & Tùy chọn thêm
                </label>
                <div className="space-y-1.5">
                  {activeItem.toppings.map((top) => {
                    const isChecked = selectedToppings.some((t) => t.id === top.id);
                    return (
                      <button
                        key={top.id}
                        type="button"
                        onClick={() => toggleTopping(top)}
                        className={`w-full p-2.5 px-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                          isChecked
                            ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                            : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                              isChecked
                                ? 'bg-terracotta border-terracotta text-white'
                                : 'border-[#DDD5CA]'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3" />}
                          </div>
                          <span>{top.name}</span>
                        </div>
                        <span className="font-semibold text-terracotta">
                          +{formatCurrency(top.priceDelta)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Note Input */}
            <div>
              <label className="block text-xs font-bold text-espresso uppercase tracking-wider mb-1.5">
                Ghi chú cho quầy pha chế
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Ít ngọt, không đá, mang về..."
                value={itemNote}
                onChange={(e) => setItemNote(e.target.value)}
                className="w-full bg-cream border border-[#DDD5CA] rounded-xl text-xs p-3 text-espresso focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta"
              />
            </div>

            {/* Quantity & Add Action */}
            <div className="pt-3 border-t border-[#EDE5DA] flex items-center justify-between gap-4">
              <div className="flex items-center border border-[#DDD5CA] rounded-xl bg-cream p-1">
                <button
                  type="button"
                  onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}
                  className="w-8 h-8 rounded-lg bg-white text-espresso font-bold hover:bg-cream text-sm flex items-center justify-center shadow-xs cursor-pointer"
                >
                  -
                </button>
                <span className="w-9 text-center font-bold text-sm text-espresso">
                  {itemQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => setItemQuantity(itemQuantity + 1)}
                  className="w-8 h-8 rounded-lg bg-white text-espresso font-bold hover:bg-cream text-sm flex items-center justify-center shadow-xs cursor-pointer"
                >
                  +
                </button>
              </div>

              <Button
                variant="primary"
                className="flex-1"
                onClick={handleAddToCart}
              >
                Thêm • {formatCurrency(modalItemTotalPrice)}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
