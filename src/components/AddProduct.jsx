import React, { useState, useContext, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axios.js";
import { ThemeContext } from "../context/ThemeContext.jsx";
import { Upload, Package, DollarSign, FileText, Tag, Palette, Ruler, Loader, Percent } from "lucide-react";

export default function AddProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    mainCategory: "",
    subcategory: "",
    discount: "",
    secondhand: false,
    sizes: [],
    colors: [],
  });

  const [imageUrl, setImageUrl] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const { theme } = useContext(ThemeContext);

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 6;
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch product data if editing
  useEffect(() => {
    if (isEdit) {
      const fetchProduct = async () => {
        try {
          const res = await axios.get(`/api/products/${id}`);
          const product = res.data;
          setForm({
            name: product.name || "",
            price: product.price || "",
            description: product.description || "",
            mainCategory: product.mainCategory || "",
            subcategory: product.subcategory || product.category || "",
            discount: product.discount || "",
            secondhand: product.secondhand || false,
            sizes: product.sizes || [],
            colors: product.colors || [],
          });
          setImageUrl(product.imageUrl || "");
          // For edit mode, start at review step
          setCurrentStep(6);
        } catch (err) {
          console.error("Failed to fetch product:", err);
          setError("Failed to load product data");
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, isEdit, totalSteps]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });


  const handleMultiChange = (e) => {
    const { name, options } = e.target;
    const selectedValues = Array.from(options)
      .filter(option => option.selected)
      .map(option => option.value);
    setForm({ ...form, [name]: selectedValues });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const fakeEvent = { target: { files: [file] } };
      handleImageUpload(fakeEvent);
    }
  };


  // ----------- IMAGE UPLOAD ------------------
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError("");
    setMessage("");

    const formData = new FormData();
    formData.append("image", file);

    try {
      const uploadResponse = await axios.post(
        `${import.meta.env.VITE_API_BASE_PROD}/api/products/upload`,
        formData,
        { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } }
      );
      setMessage(uploadResponse.data.message);
      setImageUrl(uploadResponse.data.imageUrl);
    } catch (err) {
      console.error("Image upload error:", err);
      setError(err.response?.data?.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };
   

  // ---------- SUBMIT PRODUCT ------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isEdit) {
        await axios.patch(
          `/api/products/${id}`,
          {
            ...form,
            imageUrl: imageUrl || null,
          },
          { withCredentials: true }
        );
        setMessage("Product updated successfully!");
        // Navigate back to your products
        setTimeout(() => navigate("/your-products"), 2000);
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_BASE_PROD}/api/products`,
          {
            ...form,
            imageUrl: imageUrl || null,
          },
          { withCredentials: true }
        );
        setMessage("Product added successfully!");
        // Reset form
        setForm({ name: "", price: "", description: "", mainCategory: "", subcategory: "", discount: "", secondhand: false, sizes: [], colors: [] });
        setImageUrl("");
        setCurrentStep(1); // Reset to first step
      }
      setError("");
    } catch (err) {
      setError(isEdit ? "Failed to update product." : "Failed to add product.");
    }
  };

  // ---------- STEP VALIDATION AND NAVIGATION ------------------
  const validateStep = (step) => {
    switch (step) {
      case 1:
        return form.name.trim() && imageUrl;
      case 2:
        return form.mainCategory && form.subcategory;
      case 3:
        return form.price;
      case 4:
        return true; // description is optional
      case 5:
        return true; // variants are optional
      case 6:
        return true;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
      setError(""); // Clear any errors
    } else {
      setError("Please fill in all required fields before proceeding.");
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setError(""); // Clear errors when going back
  };

  // ---------- RENDER STEP CONTENT ------------------
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      case 5:
        return renderStep5();
      case 6:
        return renderStep6();
      default:
        return null;
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Product Name */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          <Package className="inline h-4 w-4 mr-2" />
          Product Name
        </label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter product name"
          className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            theme === "dark"
              ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
          }`}
          required
        />
      </div>

      {/* IMAGE UPLOAD SECTION */}
      <div
        className={`p-6 rounded-xl border-2 border-dashed transition-all duration-200 ${
          isDragOver
            ? theme === "dark"
              ? "border-blue-400 bg-blue-900/20"
              : "border-blue-400 bg-blue-50"
            : theme === "dark"
            ? "border-gray-600 hover:border-gray-500 bg-gray-700"
            : "border-gray-300 hover:border-gray-400 bg-gray-50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="text-center">
          <Upload className={`mx-auto h-12 w-12 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`} />
          <div className="mt-4">
            <label htmlFor="image-upload" className={`cursor-pointer inline-flex items-center px-4 py-2 rounded-lg transition-colors ${
              uploading
                ? "opacity-50 cursor-not-allowed"
                : theme === "dark"
                ? "bg-gray-600 hover:bg-gray-500 text-gray-200"
                : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
            }`}>
              {uploading ? (
                <Loader className="h-5 w-5 mr-2 animate-spin" />
              ) : (
                <Upload className="h-5 w-5 mr-2" />
              )}
              {uploading ? "Uploading..." : "Choose Product Image"}
            </label>
            <input
              id="image-upload"
              type="file"
              onChange={handleImageUpload}
              className="hidden"
              accept="image/*"
              disabled={uploading}
            />
          </div>
          <p className={`mt-2 text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
            PNG, JPG, GIF up to 10MB
          </p>
        </div>

        {/* CLICKABLE PREVIEW */}
        {imageUrl && (
          <div className="mt-6 flex justify-center">
            <div
              onClick={() => setIsModalOpen(true)}
              className="cursor-pointer w-48 h-48 bg-gray-200 dark:bg-gray-600 rounded-lg shadow-lg border-4 border-white flex items-center justify-center hover:opacity-80 transition-opacity"
            >
              <img
                src={imageUrl}
                alt="Product Preview"
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <>
      {/* Main Category */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          <Tag className="inline h-4 w-4 mr-2" />
          Main Category
        </label>
        <select
          name="mainCategory"
          value={form.mainCategory}
          onChange={(e) => {
            handleChange(e);
            // Reset subcategory when main category changes
            setForm({ ...form, mainCategory: e.target.value, subcategory: "" });
          }}
          className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            theme === "dark"
              ? "bg-gray-700 border-gray-600 text-white"
              : "bg-white border-gray-300 text-gray-900"
          }`}
          required
        >
          <option value="">Select main category</option>
          <option value="Clothing">Clothing</option>
          <option value="Accessories">Accessories</option>
          <option value="Shoes">Shoes</option>
        </select>
      </div>

      {/* Subcategory */}
      {form.mainCategory && (
        <div className="relative">
          <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
            <Tag className="inline h-4 w-4 mr-2" />
            Subcategory
          </label>
          <select
            name="subcategory"
            value={form.subcategory}
            onChange={handleChange}
            className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              theme === "dark"
                ? "bg-gray-700 border-gray-600 text-white"
                : "bg-white border-gray-300 text-gray-900"
            }`}
            required
          >
            <option value="">Select subcategory</option>
            {form.mainCategory === "Clothing" && (
              <>
                <option value="Shirt">Shirt</option>
                <option value="T-Shirt">T-Shirt</option>
                <option value="Dress">Dress</option>
                <option value="Blouse">Blouse</option>
                <option value="Pants">Pants</option>
                <option value="Jeans">Jeans</option>
                <option value="Skirt">Skirt</option>
                <option value="Jacket">Jacket</option>
                <option value="Coat">Coat</option>
                <option value="Sweater">Sweater</option>
                <option value="Hoodie">Hoodie</option>
                <option value="Shorts">Shorts</option>
                <option value="Suit">Suit</option>
                <option value="Underwear">Underwear</option>
              </>
            )}
            {form.mainCategory === "Accessories" && (
              <>
                <option value="Bag">Bag</option>
                <option value="Hat">Hat</option>
                <option value="Belt">Belt</option>
                <option value="Scarf">Scarf</option>
                <option value="Jewelry">Jewelry</option>
                <option value="Watch">Watch</option>
                <option value="Gloves">Gloves</option>
                <option value="Sunglasses">Sunglasses</option>
                <option value="Tie">Tie</option>
                <option value="Wallet">Wallet</option>
              </>
            )}
            {form.mainCategory === "Shoes" && (
              <>
                <option value="Sneakers">Sneakers</option>
                <option value="Boots">Boots</option>
                <option value="Sandals">Sandals</option>
                <option value="Slippers">Slippers</option>
                <option value="Heels">Heels</option>
                <option value="Flats">Flats</option>
                <option value="Loafers">Loafers</option>
                <option value="Oxfords">Oxfords</option>
                <option value="Running Shoes">Running Shoes</option>
                <option value="Casual Shoes">Casual Shoes</option>
              </>
            )}
          </select>
        </div>
      )}
    </>
  );

  const renderStep3 = () => (
    <>
      {/* Price */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          <DollarSign className="inline h-4 w-4 mr-2" />
          Price (GEL)
        </label>
        <input
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          placeholder="0.00"
          className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            theme === "dark"
              ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
          }`}
          required
        />
      </div>

      {/* Discount */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          <Percent className="inline h-4 w-4 mr-2" />
          Discount (%)
        </label>
        <input
          name="discount"
          type="number"
          value={form.discount}
          onChange={handleChange}
          placeholder="0"
          min="0"
          max="100"
          className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            theme === "dark"
              ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
          }`}
        />
      </div>

      {/* Secondhand */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          Secondhand
        </label>
        <input
          name="secondhand"
          type="checkbox"
          checked={form.secondhand}
          onChange={(e) => setForm({ ...form, secondhand: e.target.checked })}
          className="mr-2"
        />
        <span className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>Mark as secondhand</span>
      </div>
    </>
  );

  const renderStep4 = () => (
    <>
      {/* Description */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          <FileText className="inline h-4 w-4 mr-2" />
          Description
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe your product..."
          rows={4}
          className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
            theme === "dark"
              ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
          }`}
        />
      </div>
    </>
  );

  const renderStep5 = () => (
    <>
      {/* Sizes */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          <Ruler className="inline h-4 w-4 mr-2" />
          Available Sizes
        </label>

        {/* Selected Sizes Display */}
        {form.sizes.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {form.sizes.map((size) => (
              <span
                key={size}
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  theme === "dark"
                    ? "bg-blue-600 text-white"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {size}
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      ...form,
                      sizes: form.sizes.filter(s => s !== size)
                    });
                  }}
                  className={`ml-2 hover:bg-opacity-80 rounded-full p-0.5 ${
                    theme === "dark" ? "hover:bg-blue-700" : "hover:bg-blue-200"
                  }`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Size Checkboxes */}
        <div className={`p-4 rounded-lg border transition-all duration-200 ${
          theme === "dark"
            ? "bg-gray-700 border-gray-600"
            : "bg-gray-50 border-gray-200"
        }`}>
          {form.mainCategory === "Clothing" && (
            <>
              <p className={`text-xs font-medium mb-2 ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                Clothing Sizes:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {["XS", "S", "M", "L", "XL", "XXL", "XXXL"].map((size) => (
                  <label key={size} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.sizes.includes(size)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setForm({
                            ...form,
                            sizes: [...form.sizes, size]
                          });
                        } else {
                          setForm({
                            ...form,
                            sizes: form.sizes.filter(s => s !== size)
                          });
                        }
                      }}
                      className={`w-4 h-4 rounded border-2 transition-colors ${
                        theme === "dark"
                          ? "bg-gray-600 border-gray-500 text-blue-500 focus:ring-blue-500"
                          : "bg-white border-gray-300 text-blue-600 focus:ring-blue-500"
                      }`}
                    />
                    <span className={`text-sm font-medium ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                      {size}
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}

          {form.mainCategory === "Shoes" && (
            <>
              <p className={`text-xs font-medium mb-2 ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                Shoe Sizes (EU):
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {["35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"].map((size) => (
                  <label key={size} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.sizes.includes(size)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setForm({
                            ...form,
                            sizes: [...form.sizes, size]
                          });
                        } else {
                          setForm({
                            ...form,
                            sizes: form.sizes.filter(s => s !== size)
                          });
                        }
                      }}
                      className={`w-4 h-4 rounded border-2 transition-colors ${
                        theme === "dark"
                          ? "bg-gray-600 border-gray-500 text-blue-500 focus:ring-blue-500"
                          : "bg-white border-gray-300 text-blue-600 focus:ring-blue-500"
                      }`}
                    />
                    <span className={`text-sm font-medium ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                      {size}
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}

          {form.mainCategory === "Accessories" && (
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
              Accessories typically don't have sizes. You can leave this empty or add custom sizes if needed.
            </p>
          )}

          {!form.mainCategory && (
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
              Please select a main category first to see available sizes.
            </p>
          )}
        </div>
      </div>

      {/* Colors */}
      <div className="relative">
        <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
          <Palette className="inline h-4 w-4 mr-2" />
          Available Colors
        </label>

        {/* Selected Colors Display */}
        {form.colors.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {form.colors.map((color) => (
              <span
                key={color}
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  theme === "dark"
                    ? "bg-purple-600 text-white"
                    : "bg-purple-100 text-purple-800"
                }`}
              >
                {color}
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      ...form,
                      colors: form.colors.filter(c => c !== color)
                    });
                  }}
                  className={`ml-2 hover:bg-opacity-80 rounded-full p-0.5 ${
                    theme === "dark" ? "hover:bg-purple-700" : "hover:bg-purple-200"
                  }`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Color Checkboxes */}
        <div className={`p-4 rounded-lg border transition-all duration-200 ${
          theme === "dark"
            ? "bg-gray-700 border-gray-600"
            : "bg-gray-50 border-gray-200"
        }`}>
          <div className="grid grid-cols-2 gap-3">
            {[
              "Black", "White", "Red", "Blue", "Green", "Yellow",
              "Pink", "Purple", "Orange", "Gray", "Brown", "Beige",
              "Navy", "Burgundy"
            ].map((color) => (
              <label key={color} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.colors.includes(color)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setForm({
                        ...form,
                        colors: [...form.colors, color]
                      });
                    } else {
                      setForm({
                        ...form,
                        colors: form.colors.filter(c => c !== color)
                      });
                    }
                  }}
                  className={`w-4 h-4 rounded border-2 transition-colors ${
                    theme === "dark"
                      ? "bg-gray-600 border-gray-500 text-purple-500 focus:ring-purple-500"
                      : "bg-white border-gray-300 text-purple-600 focus:ring-purple-500"
                  }`}
                />
                <span className={`text-sm font-medium ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                  {color}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  const renderStep6 = () => (
    <div className="space-y-6">
      <h3 className={`text-xl font-semibold ${theme === "dark" ? "text-white" : "text-gray-900"}`}>Review Your Product</h3>

      {/* Image Preview */}
      {imageUrl && (
        <div className="flex justify-center">
          <img src={imageUrl} alt="Product" className="w-32 h-32 object-cover rounded-lg" />
        </div>
      )}

      {/* Product Details */}
      <div className={`p-4 rounded-lg ${theme === "dark" ? "bg-gray-700" : "bg-gray-50"}`}>
        <h4 className={`font-medium mb-2 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>Product Details</h4>
        <p><strong>Name:</strong> {form.name}</p>
        <p><strong>Category:</strong> {form.mainCategory} - {form.subcategory}</p>
        <p><strong>Price:</strong> {form.price} GEL</p>
        {form.discount && <p><strong>Discount:</strong> {form.discount}%</p>}
        <p><strong>Secondhand:</strong> {form.secondhand ? "Yes" : "No"}</p>
        {form.description && <p><strong>Description:</strong> {form.description}</p>}
        {form.sizes.length > 0 && <p><strong>Sizes:</strong> {form.sizes.join(", ")}</p>}
        {form.colors.length > 0 && <p><strong>Colors:</strong> {form.colors.join(", ")}</p>}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 via-pink-600 to-rose-600 p-6 relative overflow-hidden">
        {/* Animated background decorative elements */}
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-20 left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/3 rounded-full blur-3xl animate-bounce"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/3 rounded-full blur-3xl animate-spin" style={{animationDuration: '20s'}}></div>
        
        <div className="relative z-10 flex flex-col items-center justify-center h-screen">
          <Loader className="h-12 w-12 animate-spin mx-auto mb-4 text-white" />
          <p className="text-white text-xl font-semibold">Loading product data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 animate-gradient bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className={`max-w-4xl mx-auto rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${
        theme === "dark" ? "bg-gray-800/70 border border-gray-700" : "bg-white/70 border border-gray-200"
      }`}>
        <div className={`px-8 py-6 ${theme === "dark" ? "bg-gradient-to-r from-blue-600 to-purple-600" : "bg-gradient-to-r from-blue-500 to-purple-500"}`}>
          <h2 className="text-3xl font-bold text-white text-center">{isEdit ? "Edit Product" : "Add New Product"}</h2>
          <p className="text-blue-100 text-center mt-2">{isEdit ? "Update your product details" : "Fill in the details to list your product"}</p>
        </div>

        {/* PROGRESS INDICATOR */}
        <div className="px-8 pt-6">
          <div className="flex justify-between items-center mb-4">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
              <div
                key={step}
                className={`flex-1 h-2 rounded mx-1 ${
                  step <= currentStep
                    ? theme === "dark"
                      ? "bg-blue-400"
                      : "bg-blue-500"
                    : theme === "dark"
                    ? "bg-gray-600"
                    : "bg-gray-300"
                }`}
              />
            ))}
          </div>
          <p className={`text-center text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
            Step {currentStep} of {totalSteps}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {renderStepContent()}

          {/* NAVIGATION BUTTONS */}
          <div className="flex justify-between pt-6">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  theme === "dark"
                    ? "bg-gray-600 hover:bg-gray-500 text-gray-200"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                }`}
              >
                Previous
              </button>
            )}
            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 focus:ring-4 focus:ring-blue-300 ml-auto"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 focus:ring-4 focus:ring-blue-300 ml-auto"
              >
                <Package className="inline h-5 w-5 mr-2" />
                {isEdit ? "Update Product" : "Add Product"}
              </button>
            )}
          </div>

          {/* MESSAGES */}
          {error && (
            <div className="text-center">
              <p className="text-red-500 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-lg border border-red-200 dark:border-red-800">
                {error}
              </p>
            </div>
          )}
          {message && (
            <div className="text-center">
              <p className="text-green-500 bg-green-50 dark:bg-green-900/20 px-4 py-3 rounded-lg border border-green-200 dark:border-green-800">
                {message}
              </p>
            </div>
          )}
        </form>
      </div>

      {/* IMAGE MODAL */}
      {isModalOpen && imageUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setIsModalOpen(false)}>
          <div className="relative max-w-md max-h-full p-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-2 right-2 text-white text-2xl hover:text-gray-300 bg-black bg-opacity-50 rounded-full w-8 h-8 flex items-center justify-center"
            >
              ×
            </button>
            <img
              src={imageUrl}
              alt="Product Preview"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}


