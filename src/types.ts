export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  flavor?: string;
  imageUrl: string;
  stock: number;
  status: 'active' | 'inactive';
  rating?: number;
  isHot?: boolean;
  createdAt: any;
  updatedAt: any;
}

export interface AdminUser {
  email: string;
}

export interface CartItem extends Product {
  quantity: number;
  selectedFlavor?: string;
}
