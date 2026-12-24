import { useEffect, useState } from "react";
import NewSubmissionForm from "./NewSubmissionForm";
import { type CartItem, type ProductInfo  } from "./type";
import OptionBar from "./OptionBar";
import ProductDetailed from "./ProductDetailed";
import ListCartItems from "./ListCartItems";
import { db, auth } from './firebase'
import { onAuthStateChanged, type User } from "firebase/auth";
import { setDoc, onSnapshot, doc } from "firebase/firestore";

function ProductControlHub() {
  const [cartList, setCartList] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ProductInfo | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const cartPriceFinder = cartList.find(item => item.product.id === selectedProduct?.id)?.pounds ?? 0;
  
  useEffect(() => {
    const changedSignIn = onAuthStateChanged(auth, (currentUserID) => {
      setUser(currentUserID);

      if (!currentUserID) {
        setCartList([]);
      }
    });

    return () => changedSignIn();
  }, [])

  useEffect(() => {
    if (!user) {
      return;
    }

    const shopDoc = doc(db, "carts", user.uid)

    const changeSignIn = onSnapshot(shopDoc, (snapshot) => {
      if (snapshot.exists()) {
        setCartList(snapshot.data().cart || [])
      } else {
        setCartList([]);
      }
    })

    return () => changeSignIn();
  }, [user])
  
  function handleSelectingProduct(product: ProductInfo) {
    setSelectedProduct(product);
  }

  const clearCart = async () => {
    if (!user) {
      return
    } 
    const overrideCart: CartItem[] = [];
    await setDoc(doc(db, "carts", user.uid), {cart: overrideCart})
    
  }


  const removeTarget = async (productId: string) => {
    if (!user) {
      return;
    }
    
    const redactedTarget = cartList.filter(item => item.product.id !== productId)
    await setDoc(doc(db, "carts", user.uid), {cart: redactedTarget})
  }
  

  const handlePoundUpdate = async (productId: string, aim: number) => {
    const target = cartList.find(item => item.product.id === productId);
    let result: CartItem[];
      if (!user || !target) {
        return;
      }


      if (aim <= 0) {
        result = cartList.filter(item => item.product.id !== productId)
      } else if (aim > target.product.stock) {
        return;
      } else {
        result = cartList.map(item => item.product.id === productId ? {...item, pounds: aim} : item);
      }

      await setDoc(doc(db, "carts", user.uid), {cart: result})
  }

  // function handleAddingNewInfo(product: ProductInfo, pounds: number) {
  //   if (Number.isNaN(pounds) || pounds <= 0) return;

  //   const amountList = Math.min(pounds, product.stock);

  //   setCartList(prev => {
  //     const evident = prev.some(item => item.product.id === product.id);

  //     if (!evident) {
  //       return [...prev, {product, pounds: amountList}];
  //     }

  //     return prev.map(item =>
  //       item.product.id === product.id
  //       ? {...item, pounds: Math.min(item.pounds + amountList, product.stock) }
  //       : item
  //     )
  //   })
  // }

  const handleAddingNewInfo = async (product: ProductInfo, pounds: number) => {
    const amountList = Math.min(pounds, product.stock);
    let result: CartItem[];
    if (!user || Number.isNaN(pounds) || pounds <= 0) {
      return;
    }

    const evident = cartList.some(item => item.product.id === product.id)

    if (!evident) {
      result = [...cartList, {product, pounds: amountList}]
    } else {
      result = cartList.map(item =>
        item.product.id === product.id
        ? {...item, pounds: Math.min(item.pounds + amountList, product.stock) }
        : item
      )
    }


    await setDoc(doc(db, "carts", user.uid), {cart: result})
  }

  return (
      <>
        <OptionBar onSelectProduct={handleSelectingProduct} />
        
        {selectedProduct && (
          <div className="body8">
            <ProductDetailed
              product={selectedProduct}
              key={selectedProduct.id}
              status={selectedProduct.stock - cartPriceFinder}
            />
          </div>
        )}

        <ListCartItems 
          cartList={cartList}
          onRemoveItem={removeTarget}
          onClear={clearCart}
          onChangingPounds={handlePoundUpdate}
          user={user} 
        />

        <NewSubmissionForm 
        onSubmitItem={handleAddingNewInfo}
        key={selectedProduct?.id}
        product={selectedProduct}
        />
      </>  
    )
}

export default ProductControlHub