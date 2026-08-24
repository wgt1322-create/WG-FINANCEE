import {
  Zap, Smartphone, Laptop, Sofa, Shirt, Sparkles, Gamepad2, Dumbbell, Car, Baby, Coffee, BookOpen,
  Truck, CreditCard, Percent, ShieldCheck, RefreshCw, Headphones, Star, ShoppingBag, Users, UserPlus,
  Cake, Tag, Gift, Heart, Search, Camera, Image, Mic, Paperclip, Send, X, Check, ChevronRight,
  ChevronLeft, ChevronDown, Menu, User, ShoppingCart, Bell, Home, Grid3x3, Flame, Package, MapPin,
  Trash2, Plus, Minus, Eye, Scale, Share2, Copy, Play, Pause, Square, Clock, TrendingUp, TrendingDown,
  BarChart3, PieChart, Settings, LogOut, MessageCircle, Sparkle, Filter, SlidersHorizontal, Info,
  AlertCircle, CheckCircle2, Lock, Wallet, QrCode, FileText, Headset, Video, Radio, Award, Ticket,
  Boxes, LayoutDashboard, Megaphone, LifeBuoy, ClipboardList, Wifi, WifiOff, Download, ArrowRight,
  ArrowLeft, Maximize2, Smile, ThumbsUp, Repeat, Calendar, Mail, Phone, ExternalLink, Loader2,
  type LucideIcon,
} from 'lucide-react';

const MAP = {
  Zap, Smartphone, Laptop, Sofa, Shirt, Sparkles, Gamepad2, Dumbbell, Car, Baby, Coffee, BookOpen,
  Truck, CreditCard, Percent, ShieldCheck, RefreshCw, Headphones, Star, ShoppingBag, Users, UserPlus,
  Cake, Tag, Gift, Heart, Search, Camera, Image, Mic, Paperclip, Send, X, Check, ChevronRight,
  ChevronLeft, ChevronDown, Menu, User, ShoppingCart, Bell, Home, Grid3x3, Flame, Package, MapPin,
  Trash2, Plus, Minus, Eye, Scale, Share2, Copy, Play, Pause, Square, Clock, TrendingUp, TrendingDown,
  BarChart3, PieChart, Settings, LogOut, MessageCircle, Sparkle, Filter, SlidersHorizontal, Info,
  AlertCircle, CheckCircle2, Lock, Wallet, QrCode, FileText, Headset, Video, Radio, Award, Ticket,
  Boxes, LayoutDashboard, Megaphone, LifeBuoy, ClipboardList, Wifi, WifiOff, Download, ArrowRight,
  ArrowLeft, Maximize2, Smile, ThumbsUp, Repeat, Calendar, Mail, Phone, ExternalLink, Loader2,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof MAP;

/** Ícone resolvido por nome — usado onde o ícone vem dos dados. */
export function Icon({ name, size = 16, className, strokeWidth = 2 }: { name: string; size?: number; className?: string; strokeWidth?: number }) {
  const Cmp = MAP[name as IconName] ?? Package;
  return <Cmp size={size} className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export { MAP as icons };
