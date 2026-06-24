"use client";

import React, { use, useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CreateProductDto, CreateProductVariantDto, CreateProductImageDto, ProductSize, CategoryDto } from "@/types/api.generated";
import { ChevronLeft, Upload, Trash2, Image as ImageIcon, Check, Info, ShieldAlert } from "lucide-react";
import categoriesApi from "@/lib/api/categories";
import productsApi from "@/lib/api/products";
import toast from "react-hot-toast";
import apiClient from "@/lib/api/client";

interface PageProps {
  params: Promise<{ locale: string }>;
}

// Convert ProductSize enum back to string representations for label displaying
const sizesList = [
  ProductSize.S,
  ProductSize.M,
  ProductSize.L,
  ProductSize.XL,
  ProductSize.XXL,
  ProductSize.XXXL,
];

interface LocalImagePreview {
  id: string;
  file: File;
  previewUrl: string;
  isMain: boolean;
  displayOrder: number;
}

export default function NewProductPage({ params }: PageProps) {
  const { locale } = use(params);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("Adidas");
  const [teamName, setTeamName] = useState("");
  const [season, setSeason] = useState("2025/2026");
  const [priceInput, setPriceInput] = useState("89.99");
  const [discountPrice, setDiscountPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [categories, setCategories] = useState<CategoryDto[]>([]);

  const handlePriceChange = (value: string) => {
    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
      setPriceInput(value);
    }
  };

  useEffect(() => {
    categoriesApi.getAll()
      .then((res) => {
        if (res.data) {
          setCategories(res.data);
          if (res.data.length > 0) {
            setCategoryId(res.data[0].id);
          }
        }
      })
      .catch((err) => console.error("Error loading categories:", err));
  }, []);

  // Variants state (one per ProductSize)
  const [variantStocks, setVariantStocks] = useState<Record<ProductSize, number>>({
    [ProductSize.S]: 10,
    [ProductSize.M]: 20,
    [ProductSize.L]: 15,
    [ProductSize.XL]: 5,
    [ProductSize.XXL]: 0,
    [ProductSize.XXXL]: 0,
  });

  // Images state
  const [images, setImages] = useState<LocalImagePreview[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Handlers for image upload
  const handleFiles = (files: FileList) => {
    const newImages: LocalImagePreview[] = [];
    const allowedExtensions = [".png", ".jpg", ".jpeg", ".webp"];
    const invalidFiles: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (!allowedExtensions.includes(ext)) {
        invalidFiles.push(file.name);
        continue;
      }
      if (!file.type.startsWith("image/")) continue;
      
      const previewUrl = URL.createObjectURL(file);
      newImages.push({
        id: `img-local-${Date.now()}-${Math.random()}`,
        file,
        previewUrl,
        isMain: images.length === 0 && newImages.length === 0, // Set first image as main automatically
        displayOrder: images.length + newImages.length,
      });
    }

    if (invalidFiles.length > 0) {
      const msg = locale === "az"
        ? `Aşağıdakı faylların formatı dəstəklənmir: ${invalidFiles.join(", ")}. Yalnız PNG, JPG, JPEG və WEBP formatlarına icazə verilir.`
        : locale === "en"
        ? `The following files have unsupported formats: ${invalidFiles.join(", ")}. Only PNG, JPG, JPEG, and WEBP formats are allowed.`
        : `Следующие файлы имеют неподдерживаемый формат: ${invalidFiles.join(", ")}. Разрешены только форматы PNG, JPG, JPEG и WEBP.`;
      toast.error(msg, { duration: 6000 });
    }

    setImages((prev) => [...prev, ...newImages]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      // If we removed the main image, set another one as main if available
      if (prev.find((img) => img.id === id)?.isMain && filtered.length > 0) {
        filtered[0].isMain = true;
      }
      return filtered;
    });
  };

  const setMainImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        isMain: img.id === id,
      }))
    );
  };

  const handleVariantStockChange = (size: ProductSize, value: string) => {
    const stock = Math.max(0, parseInt(value) || 0);
    setVariantStocks((prev) => ({
      ...prev,
      [size]: stock,
    }));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !sku || !brand || !teamName) {
      toast.error("Пожалуйста, заполните все обязательные поля!");
      return;
    }

    if (!categoryId) {
      toast.error("Пожалуйста, выберите категорию!");
      return;
    }

    if (images.length === 0) {
      toast.error("Пожалуйста, добавьте хотя бы одно изображение!");
      return;
    }

    setIsSubmitting(true);
    try {
      // Map active variants where stockQuantity > 0 and clean up fields
      const variantsDto = Object.entries(variantStocks)
        .map(([sizeStr, stock]) => {
          return {
            size: sizeStr.toUpperCase() as ProductSize,
            stockQuantity: Number(stock),
            priceOverride: discountPrice ? Number(discountPrice) : null,
            color: "Default",
            isActive: true,
          };
        })
        .filter((v) => v.stockQuantity > 0) as unknown as CreateProductVariantDto[];

      // Generate a URL-friendly slug matching C# validation: ^[a-z0-9]+(?:-[a-z0-9]+)*$
      const generatedSlug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // удаляем всё кроме латиницы, цифр и дефисов
        .replace(/[\s-]+/g, '-')       // заменяем пробелы и группы дефисов на один дефис
        .replace(/^-+|-+$/g, '');      // срезаем дефисы по краям

      const selectedCategory = categories.find(cat => cat.id === categoryId);
      const leagueName = selectedCategory ? selectedCategory.name : "Другие (Others)";

      // 1. Create product without images first (as JSON payload)
      const createDto: CreateProductDto = {
        name: name,
        slug: generatedSlug,
        sku: sku,
        description: description || null,
        brand: brand,
        league: leagueName,
        teamName: teamName,
        season: season,
        basePrice: Number(priceInput) || 0,
        isFeatured: isFeatured,
        categoryId: categoryId,
        variants: variantsDto.length > 0 ? variantsDto : null,
        images: [], // empty images array first
      };

      console.log("=== ОТПРАВЛЯЕМЫЙ PAYLOAD НА БЭКЕНД ===", JSON.stringify(createDto, null, 2));

      let newProductId: string | null = null;
      try {
        const productResponse = await productsApi.adminCreate(createDto);
        newProductId = productResponse.data?.id || null;

        if (!newProductId) {
          throw new Error("Не удалось получить идентификатор созданного товара");
        }

        // 2. Upload image files to POST /admin/products/{id}/upload-images as multipart/form-data
        if (images.length > 0) {
          const formData = new FormData();
          images.forEach((img) => {
            formData.append("images", img.file);
          });

          const uploadUrl = `admin/products/${newProductId}/upload-images`;

          await apiClient.post(uploadUrl, formData, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });
        }

        toast.success("Товар успешно создан и опубликован!");
        router.push(`/${locale}/admin/products`);
      } catch (err: any) {
        if (newProductId) {
          try {
            console.log("Rolling back created product due to image upload failure:", newProductId);
            await productsApi.adminDelete(newProductId);
          } catch (deleteErr) {
            console.error("Rollback failed for product:", newProductId, deleteErr);
          }
        }
        throw err;
      }
    } catch (err: any) {
      if (err.response?.data?.errors) {
        console.error("=== ОШИБКИ ВАЛИДАЦИИ БЭКЕНДА ===", err.response.data.errors);
        const errorMessages = Object.entries(err.response.data.errors)
          .map(([field, msgs]: any) => {
            const messageList = Array.isArray(msgs) ? msgs : [String(msgs)];
            return `${field}: ${messageList.join(', ')}`;
          })
          .join(' | ');
        toast.error(`Ошибка сервера -> ${errorMessages}`, { duration: 10000 });
      } else {
        console.error("=== ОШИБКА ЗАПРОСА ===", err);
        toast.error(err.response?.data?.message || err.message || "Ошибка при создании товара");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-10 px-4 md:px-6">
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center">
          <Link
            href={`/${locale}/admin/products`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-wider transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Назад к списку товаров</span>
          </Link>
        </div>

        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-650" />
            <span>Добавление новой джерси</span>
          </h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            Заполните параметры товара для публикации на публичной витрине каталога
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 divide-y divide-slate-100">
          
          {/* Block 1: Main Product Fields */}
          <div className="space-y-6">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              1. Основная информация
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Product Name */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Название джерси *
                </label>
                <input
                  type="text"
                  placeholder="Например: FC Barcelona Home Jersey 2025/2026"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs p-3.5 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-xl transition-all font-medium"
                />
              </div>

              {/* SKU */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Артикул (SKU) *
                </label>
                <input
                  type="text"
                  placeholder="Например: FCB-HM-25"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full text-xs p-3.5 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-xl transition-all font-mono font-medium"
                />
              </div>

              {/* Brand */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Бренд *
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full text-xs p-3.5 border border-slate-300 text-slate-950 focus:border-slate-900 outline-hidden rounded-xl transition-all font-bold text-slate-700"
                >
                  <option value="Adidas">Adidas</option>
                  <option value="Nike">Nike</option>
                  <option value="Puma">Puma</option>
                  <option value="Castore">Castore</option>
                  <option value="New Balance">New Balance</option>
                </select>
              </div>



              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Категория *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full text-xs p-3.5 border border-slate-300 text-slate-950 focus:border-slate-900 outline-hidden rounded-xl transition-all font-bold text-slate-700"
                  required
                >
                  <option value="" disabled>Выберите категорию</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Team Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Название команды *
                </label>
                <input
                  type="text"
                  placeholder="Например: Barcelona"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full text-xs p-3.5 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-xl transition-all font-medium"
                />
              </div>

              {/* Season */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Сезон
                </label>
                <input
                  type="text"
                  placeholder="Например: 2025/2026"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full text-xs p-3.5 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-xl transition-all font-medium"
                />
              </div>

              {/* Featured toggle */}
              <div className="flex items-center gap-3 pt-6">
                <input
                  type="checkbox"
                  id="isFeatured"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4.5 w-4.5 rounded-sm border-slate-300 text-slate-900 focus:ring-slate-900 accent-slate-900 cursor-pointer"
                />
                <label htmlFor="isFeatured" className="text-xs font-bold text-slate-700 select-none cursor-pointer">
                  Рекомендовать на главной (Featured)
                </label>
              </div>

              {/* Description */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Описание товара
                </label>
                <textarea
                  rows={4}
                  placeholder="Введите описание джерси, материал, технологию и прочую информацию..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs p-3.5 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-xl transition-all resize-none font-medium"
                />
              </div>

            </div>
          </div>

          {/* Block 2: Price & Variants Stocks */}
          <div className="space-y-6 pt-8">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              2. Цены и складские запасы
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Prices column */}
              <div className="md:col-span-1 space-y-4">
                {/* Base Price */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    Базовая цена (₼) *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={priceInput}
                      onChange={(e) => handlePriceChange(e.target.value)}
                      className="w-full text-xs p-3.5 pr-14 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-xl transition-all font-mono font-medium"
                      placeholder="89.99"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wider px-2 py-1.5 rounded-md border border-slate-200">
                      AZN
                    </div>
                  </div>
                </div>

                {/* Discount Price */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    Цена со скидкой (₼)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={discountPrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || /^\d*\.?\d{0,2}$/.test(val)) {
                          setDiscountPrice(val);
                        }
                      }}
                      className="w-full text-xs p-3.5 pr-14 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-xl transition-all font-mono font-medium"
                      placeholder="Опционально"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wider px-2 py-1.5 rounded-md border border-slate-200">
                      AZN
                    </div>
                  </div>
                </div>
              </div>

              {/* Stock quantities per size */}
              <div className="md:col-span-2 space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Размеры и остаток на складе
                </label>
                
                <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {sizesList.map((size) => (
                    <div key={size} className="flex items-center justify-between p-3.5 bg-white hover:bg-slate-50/20">
                      <span className="text-xs font-black text-slate-800 font-mono w-16">{size}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Кол-во:</span>
                        <input
                          type="number"
                          min="0"
                          value={variantStocks[size] ?? 0}
                          onChange={(e) => handleVariantStockChange(size, e.target.value)}
                          className="w-24 text-xs px-3 py-1.5 text-center border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-900 outline-hidden rounded-lg font-mono font-medium"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex items-start gap-2 text-[10px] text-slate-450 font-bold bg-slate-50 p-3 rounded-lg border border-slate-100/50">
                  <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-500" />
                  <p className="leading-relaxed">
                    Если для какого-то размера указано количество 0, данный вариант джерси будет отображаться на витрине как отсутствующий на складе (disabled).
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Block 3: Drag & Drop Images */}
          <div className="space-y-6 pt-8">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              3. Изображения джерси
            </h2>

            {/* Drag and drop zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer text-center ${
                isDragging
                  ? "border-red-600 bg-red-50/10"
                  : "border-slate-200 hover:border-slate-400 bg-slate-50/10"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/*"
                onChange={(e) => e.target.files && handleFiles(e.target.files)}
                className="hidden"
              />
              <div className="p-3 bg-white border border-slate-100 rounded-full text-slate-400 shadow-xs">
                <Upload className="h-6 w-6 stroke-[1.2]" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Перетащите сюда изображения джерси
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  или кликните на эту область для выбора файлов
                </p>
              </div>
            </div>

            {/* Images previews grid */}
            {images.length > 0 && (
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Загруженные кадры ({images.length})
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {images.map((img) => (
                    <div
                      key={img.id}
                      className={`relative border rounded-xl overflow-hidden bg-white p-2 group transition-all ${
                        img.isMain ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-150 hover:border-slate-300"
                      }`}
                    >
                      {/* Image frame */}
                      <div className="relative h-32 w-full bg-slate-50 rounded-lg overflow-hidden flex items-center justify-center">
                        <Image
                          src={img.previewUrl}
                          alt="preview"
                          fill
                          sizes="120px"
                          className="object-contain p-2"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage(img.id);
                          }}
                          className="absolute top-1.5 right-1.5 p-1.5 bg-white border border-slate-100 hover:text-red-600 hover:border-red-100 rounded-md shadow-sm transition-colors text-slate-450 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>

                      {/* Main switcher bar */}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setMainImage(img.id)}
                          className={`flex-1 text-[9px] font-black uppercase tracking-wider text-center py-1 rounded-md border transition-all cursor-pointer ${
                            img.isMain
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-550 border-slate-200 hover:border-slate-400 hover:text-slate-800"
                          }`}
                        >
                          {img.isMain ? "Главная" : "Сделать главной"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions Footer */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-end gap-3">
            <Link
              href={`/${locale}/admin/products`}
              className="w-full sm:w-auto text-center px-6 py-3.5 border border-slate-200 hover:border-slate-950 rounded-xl text-xs font-bold text-slate-700 uppercase tracking-wider transition-colors cursor-pointer"
            >
              Отмена
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || images.length === 0}
              className="w-full sm:w-auto px-10 py-3.5 bg-slate-900 hover:bg-red-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-colors duration-300 cursor-pointer disabled:bg-slate-200 disabled:text-slate-450 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Сохранение..." : "Сохранить джерси"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
