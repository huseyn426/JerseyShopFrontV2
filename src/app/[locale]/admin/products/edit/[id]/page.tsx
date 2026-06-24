"use client";

import React, { use, useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { UpdateProductDto, UpdateProductVariantDto, UpdateProductImageDto, ProductSize, CategoryDto, ProductDetailsDto } from "@/types/api.generated";
import { ChevronLeft, Upload, Trash2, Check, Info, ShieldAlert, RefreshCw } from "lucide-react";
import categoriesApi from "@/lib/api/categories";
import productsApi from "@/lib/api/products";
import toast from "react-hot-toast";
import apiClient from "@/lib/api/client";

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

const sizesList = [
  ProductSize.S,
  ProductSize.M,
  ProductSize.L,
  ProductSize.XL,
  ProductSize.XXL,
  ProductSize.XXXL,
];

const isDummyUrl = (url: string): boolean => {
  if (!url) return false;
  return url.includes("images.example.com") || 
         url.includes("placehold.co") || 
         url.includes("via.placeholder.com") || 
         url.includes("example.com");
};

interface LocalImagePreview {
  id: string;
  file: File;
  previewUrl: string;
  isMain: boolean;
  displayOrder: number;
}

interface ExistingImageState {
  id: string;
  imageUrl: string;
  isMain: boolean;
  displayOrder: number;
}

export default function EditProductPage({ params }: PageProps) {
  const { locale, id } = use(params);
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
  const [productDetails, setProductDetails] = useState<ProductDetailsDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Variants stock count state
  const [variantStocks, setVariantStocks] = useState<Record<ProductSize, number>>({
    [ProductSize.S]: 0,
    [ProductSize.M]: 0,
    [ProductSize.L]: 0,
    [ProductSize.XL]: 0,
    [ProductSize.XXL]: 0,
    [ProductSize.XXXL]: 0,
  });

  // Images states
  const [existingImages, setExistingImages] = useState<ExistingImageState[]>([]);
  const [newImages, setNewImages] = useState<LocalImagePreview[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handlePriceChange = (value: string) => {
    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
      setPriceInput(value);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Fetch categories first
        const catRes = await categoriesApi.getAll();
        if (catRes.data) {
          setCategories(catRes.data);
        }

        // Fetch product details
        const prodRes = await productsApi.getById(id);
        const prod = prodRes.data;
        if (prod) {
          setProductDetails(prod);
          setName(prod.name || "");
          setSku(prod.sku || "");
          setDescription(prod.description || "");
          setBrand(prod.brand || "Adidas");
          setTeamName(prod.teamName || "");
          setSeason(prod.season || "2025/2026");
          setPriceInput(prod.basePrice ? prod.basePrice.toString() : "0.00");
          setCategoryId(prod.category?.id || "");
          setIsFeatured(prod.isFeatured || false);

          // Map stock quantities
          const stocks: Record<ProductSize, number> = {
            [ProductSize.S]: 0,
            [ProductSize.M]: 0,
            [ProductSize.L]: 0,
            [ProductSize.XL]: 0,
            [ProductSize.XXL]: 0,
            [ProductSize.XXXL]: 0,
          };
          prod.variants?.forEach((v) => {
            if (v.size in stocks) {
              stocks[v.size] = v.stockQuantity;
            }
          });
          setVariantStocks(stocks);

          const firstOverride = prod.variants?.find(v => v.priceOverride !== null)?.priceOverride;
          setDiscountPrice(firstOverride ? firstOverride.toString() : "");

          // Map existing images
          if (prod.images) {
            const mappedImages = prod.images.map((img) => ({
              id: img.id,
              imageUrl: img.imageUrl || "",
              isMain: img.isMain,
              displayOrder: img.displayOrder,
            }));
            setExistingImages(mappedImages);
          }
        }
      } catch (err) {
        console.error("Error loading product details:", err);
        toast.error("Не удалось загрузить данные товара");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      loadData();
    }
  }, [id]);

  // Handlers for image upload
  const handleFiles = (files: FileList) => {
    const addedImages: LocalImagePreview[] = [];
    const totalCurrentCount = existingImages.length + newImages.length;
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
      addedImages.push({
        id: `img-local-${Date.now()}-${Math.random()}`,
        file,
        previewUrl,
        isMain: totalCurrentCount === 0 && addedImages.length === 0, // Set as main automatically if no images exist
        displayOrder: totalCurrentCount + addedImages.length,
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

    setNewImages((prev) => [...prev, ...addedImages]);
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

  const removeExistingImage = (imgId: string) => {
    setExistingImages((prev) => {
      const filtered = prev.filter((img) => img.id !== imgId);
      // If we removed the main image, make another one main (prioritizing remaining existing images, then new ones)
      const wasMain = prev.find((img) => img.id === imgId)?.isMain;
      if (wasMain) {
        if (filtered.length > 0) {
          filtered[0].isMain = true;
        } else if (newImages.length > 0) {
          setNewImages((prevNew) => {
            const updatedNew = [...prevNew];
            if (updatedNew.length > 0) {
              updatedNew[0].isMain = true;
            }
            return updatedNew;
          });
        }
      }
      return filtered;
    });
  };

  const removeNewImage = (imgId: string) => {
    setNewImages((prev) => {
      const filtered = prev.filter((img) => img.id !== imgId);
      const wasMain = prev.find((img) => img.id === imgId)?.isMain;
      if (wasMain) {
        if (existingImages.length > 0) {
          setExistingImages((prevExist) => {
            const updatedExist = [...prevExist];
            if (updatedExist.length > 0) {
              updatedExist[0].isMain = true;
            }
            return updatedExist;
          });
        } else if (filtered.length > 0) {
          filtered[0].isMain = true;
        }
      }
      return filtered;
    });
  };

  const setMainImage = (imgId: string, isExisting: boolean) => {
    setExistingImages((prev) =>
      prev.map((img) => ({
        ...img,
        isMain: isExisting ? img.id === imgId : false,
      }))
    );
    setNewImages((prev) =>
      prev.map((img) => ({
        ...img,
        isMain: !isExisting ? img.id === imgId : false,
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

    if (existingImages.length === 0 && newImages.length === 0) {
      toast.error("Пожалуйста, добавьте хотя бы одно изображение!");
      return;
    }

    setIsSubmitting(true);
    try {
      // Map variants with existing IDs where match
      const variantsDto: UpdateProductVariantDto[] = Object.entries(variantStocks)
        .map(([sizeStr, stock]) => {
          const sizeVal = sizeStr as ProductSize;
          const existingVariant = productDetails?.variants?.find((v) => v.size === sizeVal);
          return {
            id: existingVariant?.id || null,
            size: sizeVal,
            color: "Default",
            stockQuantity: Number(stock),
            priceOverride: discountPrice ? Number(discountPrice) : null,
            isActive: Number(stock) > 0,
          };
        })
        .filter((v) => v.stockQuantity > 0);

      // Map existing remaining images. Filter out seeded mock/placeholder (AI) URLs if new files are being uploaded
      const imagesDto: UpdateProductImageDto[] = existingImages
        .filter((img) => !(newImages.length > 0 && isDummyUrl(img.imageUrl)))
        .map((img, idx) => ({
          id: img.id,
          imageUrl: img.imageUrl,
          isMain: img.isMain,
          displayOrder: idx,
        }));

      const selectedCategory = categories.find(cat => cat.id === categoryId);
      const leagueName = selectedCategory ? selectedCategory.name : "Другие (Others)";

      const generatedSlug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // удаляем всё кроме латиницы, цифр и дефисов
        .replace(/[\s-]+/g, '-')       // заменяем пробелы и группы дефисов на один дефис
        .replace(/^-+|-+$/g, '');      // срезаем дефисы по краям

      // Update product DTO
      const updateDto: UpdateProductDto = {
        name,
        slug: generatedSlug,
        sku,
        description: description || null,
        brand,
        league: leagueName,
        teamName,
        season,
        basePrice: parseFloat(priceInput) || 0,
        isActive: true,
        isFeatured,
        categoryId,
        variants: variantsDto.length > 0 ? variantsDto : null,
        images: imagesDto,
      };

      // 1. Trigger put request to update details
      await productsApi.adminUpdate(id, updateDto);

      // 2. Upload any newly added files if present as FormData to correct endpoint
      if (newImages.length > 0) {
        const formData = new FormData();
        newImages.forEach((img) => {
          formData.append("images", img.file);
        });

        const productId = productDetails?.id || id;
        const uploadUrl = `admin/products/${productId}/upload-images`;

        await apiClient.post(uploadUrl, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      toast.success("Товар успешно сохранен!");
      router.push(`/${locale}/admin/products`);
    } catch (err: any) {
      console.error(err);
      if (err.response?.data?.errors) {
        console.dir(err.response.data.errors);
        const errors = err.response.data.errors;
        Object.entries(errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach((msg) => toast.error(`${field}: ${msg}`));
          } else if (typeof messages === "string") {
            toast.error(`${field}: ${messages}`);
          }
        });
      } else {
        toast.error(err.message || "Ошибка при сохранении изменений");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white min-h-screen py-10 px-4 md:px-6 flex items-center justify-center">
        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider animate-pulse flex items-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Загрузка данных товара...</span>
        </div>
      </div>
    );
  }

  // imageBaseUrl removed, direct absolute URLs consumed

  return (
    <div className="bg-white min-h-screen py-10 px-4 md:px-6">
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center">
          <Link
            href={`/${locale}/admin/products`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-450 hover:text-slate-950 uppercase tracking-wider transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Назад к списку товаров</span>
          </Link>
        </div>

        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-slate-900" />
            <span>Редактирование джерси</span>
          </h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            Измените параметры товара. Все изменения применятся сразу после сохранения.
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
                    Если для какого-то размера указано количество 0, данный вариант джерси будет отображаться на витрине как отсутствующий на складе.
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
                  ? "border-slate-900 bg-slate-50/50"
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
                  Перетащите сюда новые изображения джерси
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  или кликните на эту область для выбора файлов
                </p>
              </div>
            </div>

            {/* Images previews grid (Combined existing + new images) */}
            {(existingImages.length > 0 || newImages.length > 0) && (
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Загруженные кадры ({existingImages.length + newImages.length})
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  
                  {/* Existing Images */}
                  {existingImages.map((img) => {
                    const fullUrl = img.imageUrl;
                    return (
                      <div
                        key={img.id}
                        className={`relative border rounded-xl overflow-hidden bg-white p-2 group transition-all ${
                          img.isMain ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-150 hover:border-slate-300"
                        }`}
                      >
                        <div className="relative h-32 w-full bg-slate-50 rounded-lg overflow-hidden flex items-center justify-center">
                          <Image
                            src={fullUrl}
                            alt="preview"
                            fill
                            sizes="120px"
                            className="object-contain p-2"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeExistingImage(img.id);
                            }}
                            className="absolute top-1.5 right-1.5 p-1.5 bg-white border border-slate-100 hover:text-red-650 hover:border-red-100 rounded-md shadow-sm transition-colors text-slate-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setMainImage(img.id, true)}
                            className={`flex-1 text-[9px] font-black uppercase tracking-wider text-center py-1 rounded-md border transition-all cursor-pointer ${
                              img.isMain
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-800"
                            }`}
                          >
                            {img.isMain ? "Главная" : "Сделать главной"}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* New Images */}
                  {newImages.map((img) => (
                    <div
                      key={img.id}
                      className={`relative border rounded-xl overflow-hidden bg-white p-2 group transition-all ${
                        img.isMain ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-150 hover:border-slate-300"
                      }`}
                    >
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
                            removeNewImage(img.id);
                          }}
                          className="absolute top-1.5 right-1.5 p-1.5 bg-white border border-slate-100 hover:text-red-650 hover:border-red-100 rounded-md shadow-sm transition-colors text-slate-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setMainImage(img.id, false)}
                          className={`flex-1 text-[9px] font-black uppercase tracking-wider text-center py-1 rounded-md border transition-all cursor-pointer ${
                            img.isMain
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-800"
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
              disabled={isSubmitting || (existingImages.length === 0 && newImages.length === 0)}
              className="w-full sm:w-auto px-10 py-3.5 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-colors duration-300 cursor-pointer disabled:bg-slate-200 disabled:text-slate-450 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Сохранение..." : "Сохранить изменения"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
