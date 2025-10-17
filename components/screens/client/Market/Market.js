import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  Dimensions,
  Animated,
  StatusBar,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { showToast } from "../../../ToastComponent/Toast";
import { formatAmount } from "../../../formatAmount";
import { HttpClient } from "../../../../api/HttpClient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCart } from "../../../../context/CartContext";
import { useChatNavigation } from "../../../../hooks/useChatNavigation";
import { ChatConnectionLoader } from "../../../reusuableComponents/ChatConnectionLoader";
import { EmptyData } from "../../../reusuableComponents/EmptyData";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

// SkeletonCard component for loading state
const SkeletonCard = () => {
  const shimmer = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loopAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    loopAnim.start();
    return () => loopAnim.stop();
  }, [shimmer]);

  return (
    <Animated.View
      style={{
        width: CARD_WIDTH,
        marginBottom: 18,
        opacity: shimmer,
      }}
      className="bg-white rounded-2xl shadow-sm overflow-hidden mr-3"
    >
      <View
        style={{
          width: "100%",
          height: 110,
          backgroundColor: "#ececec",
        }}
      />
      <View className="p-3">
        <View
          style={{
            width: "70%",
            height: 16,
            backgroundColor: "#ececec",
            borderRadius: 4,
            marginBottom: 8,
          }}
        />
        <View
          style={{
            width: "90%",
            height: 10,
            backgroundColor: "#ececec",
            borderRadius: 4,
            marginBottom: 8,
          }}
        />
        <View
          style={{
            width: "60%",
            height: 10,
            backgroundColor: "#ececec",
            borderRadius: 4,
            marginBottom: 8,
          }}
        />
        <View
          style={{
            width: "40%",
            height: 13,
            backgroundColor: "#ececec",
            borderRadius: 4,
            marginBottom: 8,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 4,
          }}
        >
          {[...Array(5)].map((_, i) => (
            <View
              key={i}
              style={{
                width: 14,
                height: 14,
                backgroundColor: "#ececec",
                borderRadius: 7,
                marginRight: 2,
              }}
            />
          ))}
          <View
            style={{
              width: 20,
              height: 10,
              backgroundColor: "#ececec",
              borderRadius: 4,
              marginLeft: 4,
            }}
          />
        </View>
      </View>
    </Animated.View>
  );
};

export default function Market() {
  const navigation = useNavigation();
  const { cartItems = [], fetchCart, loading: cartLoading } = useCart() || {};
  const { navigateToChat, isConnecting } = useChatNavigation() || {};

  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]); // start with array to avoid undefined
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState({});

  // Guard cartItems in case context is not ready
  const cartProductIds = Array.isArray(cartItems)
    ? cartItems.map(
        (item) =>
          item?.product?.id ||
          item?.product?._id ||
          item?.productId ||
          item?.id ||
          item?._id
      )
    : [];

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await HttpClient.get("/products/getAllProductsRatings");
      // Resilience: check that response contains the array
      const incoming = res?.data?.data;
      if (Array.isArray(incoming)) {
        setProducts(incoming);
      } else if (Array.isArray(res?.data)) {
        setProducts(res.data);
      } else {
        // fallback: empty array and show message
        setProducts([]);
        // optionally show a toast if you expect data but didn't get it
      }
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || "Failed to fetch products.";
      if (error?.response && error?.response?.data) {
        showToast.error(message);
      } else {
        console.warn("Fetch products error:", error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetch();
      if (typeof fetchCart === "function") {
        fetchCart();
      }
      // no cleanup required here
    }, [fetch, fetchCart])
  );

  const handleAddToCart = async (product) => {
    const productId = product?.id || product?._id;
    if (!productId) {
      showToast.error("Invalid product");
      return;
    }

    setAddingToCart((prev) => ({ ...prev, [productId]: true }));

    try {
      const res = await HttpClient.post("/client/addProductTocart", {
        productId: productId,
      });
      if (typeof fetchCart === "function") {
        await fetchCart(); // Refresh cart after adding
      }
      showToast.success(res?.data?.message || "Added to cart");
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.message ||
        "Failed to add to cart.";
      showToast.error(message);
    } finally {
      setAddingToCart((prev) => {
        const { [productId]: removed, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleAddToCartFromModal = async (product, quantity) => {
    for (let i = 0; i < quantity; i++) {
      // await in sequence to maintain order/avoid rate limits
      // but you might want to batch in the API side instead
      // If product is invalid, bail out
      if (!product) break;
      // eslint-disable-next-line no-await-in-loop
      await handleAddToCart(product);
    }
  };

  const handleProductPress = (product) => {
    navigation.navigate("ProductDetailsScreen", {
      product,
      onAddToCart: handleAddToCartFromModal,
      cartProductIds,
      addingToCart,
    });
  };

  const handleChatVendor = (product) => {
    const vendorId = product?.vendor?.id || product?.vendor?._id;
    const vendorName = product?.vendor?.vendorOnboarding?.businessName || product?.vendor?.name;

    if (vendorId && typeof navigateToChat === "function") {
      navigateToChat(navigation, {
        vendorId,
        receiverName: vendorName,
        chat: {
          id: vendorId,
          name: vendorName,
          vendorId,
        },
      });
    } else {
      showToast.error("Unable to start chat with vendor.");
    }
  };

  // Guarded filter — ensure products is an array
  const filteredProducts = Array.isArray(products)
    ? products.filter((item) => {
        const query = (search || "").toLowerCase();
        return (
          (item?.productName || item?.title || "")
            .toString()
            .toLowerCase()
            .includes(query) ||
          (item?.vendor?.vendorOnboarding?.businessName || "")
            .toString()
            .toLowerCase()
            .includes(query)
        );
      })
    : [];

  const renderProduct = ({ item }) => {
    const productId = item?.id || item?._id;
    const isInCart = cartProductIds.includes(productId);
    const rating = Number(item?.rating) || 0;
    const reviewsCount = Number(item?.reviews) || 0;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleProductPress(item)}
      >
        <StatusBar backgroundColor="#EB278D" barStyle="dark-content" />
        <View
          style={{ width: CARD_WIDTH, marginBottom: 18 }}
          className="bg-white rounded-2xl shadow-sm overflow-hidden mr-3"
        >
          <Image
            source={
              item?.picture
                ? { uri: item.picture }
                : require("../../../../assets/img/product1.jpg")
            }
            style={{ width: "100%", height: 110 }}
            resizeMode="cover"
          />
          <View className="p-3">
            <Text
              style={{ fontFamily: "latoBold" }}
              className="text-[18px] text-faintDark mb-1"
            >
              {item?.productName || item?.title || "Untitled product"}
            </Text>
            <View className="flex-row items-center justify-between">
              <Text
                style={{ fontFamily: "latoBold" }}
                className="text-[12px] w-[80%] my-2"
              >
                Vendor: {item?.vendor?.vendorOnboarding?.businessName || "Unknown"}
              </Text>
              <TouchableOpacity onPress={() => handleChatVendor(item)}>
                <MaterialIcons name="chat" size={20} color="#EB278D" />
              </TouchableOpacity>
            </View>
            <Text
              style={{ fontFamily: "latoBold" }}
              className="text-[15px] text-faintDark mb-1"
            >
              {formatAmount(item?.price ?? 0)}
            </Text>
            <View className="flex-row items-center justify-between mt-1">
              <View className="flex-row items-center">
                {[...Array(5)].map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < Math.floor(rating) ? "star" : "star-outline"}
                    size={14}
                    color="#FFC107"
                  />
                ))}
                <Text
                  style={{ fontFamily: "latoRegular" }}
                  className="text-[12px] ml-1 text-[#A9A9A9]"
                >
                  {reviewsCount.toLocaleString()}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              disabled={addingToCart[productId] || isInCart}
              className={` py-2 rounded-[8px] mt-3 ${addingToCart[productId] ? "opacity-50" : ""} ${isInCart ? "border border-primary" : "bg-primary"}`}
              onPress={() => handleAddToCart(item)}
            >
              <Text
                style={{ fontFamily: "poppinsRegular" }}
                className={`text-[13px] text-center  ${isInCart ? "text-primary" : "text-white"}`}
              >
                {isInCart
                  ? "Added to Cart"
                  : addingToCart[productId]
                    ? "Adding..."
                    : "Add to Cart"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-secondary">
      {/* Chat Connection Loader */}
      <ChatConnectionLoader visible={isConnecting} />

      {/* Top Bar */}
      <View className="pt-[60px] pb-[10px] mb-6 shadow-sm items-center justify-between flex-row bg-secondary px-4">
        <View style={{ width: 26 }} />
        <Text
          style={{ fontFamily: "latoBold" }}
          className="text-[18px] text-faintDark"
        >
          Market
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("CartScreen")}
          className="relative"
        >
          <Ionicons name="cart-outline" size={26} color="#EB278D" />
          {Array.isArray(cartItems) && cartItems.length > 0 && (
            <View
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                minWidth: 16,
                height: 16,
                borderRadius: 8,
                backgroundColor: "#EB278D",
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 3,
              }}
            >
              <Text style={{ color: "#fff", fontSize: 12, fontWeight: "bold" }}>
                {cartItems.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Bar & Filter */}
      <View className="flex-row items-center px-4 mt-2 mb-2">
        <View className="flex-row items-center flex-1 bg-secondary border border-[#F9BCDC] rounded-xl px-4 mr-3">
          <MaterialIcons name="search" size={22} color="#8c817a" />
          <TextInput
            className="ml-2 text-sm pt-5 pb-4 placeholder:text-faintDark2"
            placeholder="Search Market"
            cursorColor="#EB278D"
            style={{ fontFamily: "poppinsRegular" }}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Item Count & Filter */}
      <View className="flex-row items-center justify-between px-4 my-5">
        <Text
          className="text-[18px] text-faintDark"
          style={{ fontFamily: "latoBold" }}
        >
          {filteredProducts.length.toLocaleString()} Items
        </Text>
      </View>

      {/* Product Grid */}
      {loading ? (
        <FlatList
          data={Array.from({ length: 6 })}
          renderItem={() => <SkeletonCard />}
          keyExtractor={(_, idx) => idx.toString()}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        />
      ) : !Array.isArray(products) || products.length === 0 ? (
        <EmptyData msg="No products found" />
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProduct}
          keyExtractor={(item) => (item?.id?.toString() || item?._id?.toString() || Math.random().toString())}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        />
      )}
    </View>
  );
}
