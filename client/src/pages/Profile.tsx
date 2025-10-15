import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Coins, ShoppingBag, Gift, LogOut, Loader2, RotateCcw, ChevronDown, ChevronUp, MapPin, Plus, Trash2, Star, Truck, Package, Clock, CheckCircle, XCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDeliveryAddressSchema } from "@shared/schema";
import type { DeliveryAddress } from "@shared/schema";
import { z } from "zod";

const addressFormSchema = insertDeliveryAddressSchema.omit({ userId: true });

export default function Profile() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<DeliveryAddress | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: orders = [] } = useQuery({
    queryKey: ["/api/orders"],
    enabled: isAuthenticated,
  });

  const { data: addresses = [] } = useQuery<DeliveryAddress[]>({
    queryKey: ["/api/addresses"],
    enabled: isAuthenticated,
  });

  const addressForm = useForm<z.infer<typeof addressFormSchema>>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      label: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "USA",
      isDefault: false,
    },
  });

  useEffect(() => {
    if (editingAddress) {
      addressForm.reset({
        label: editingAddress.label,
        street: editingAddress.street,
        city: editingAddress.city,
        state: editingAddress.state,
        zipCode: editingAddress.zipCode,
        country: editingAddress.country,
        isDefault: editingAddress.isDefault,
      });
    } else {
      addressForm.reset({
        label: "",
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "USA",
        isDefault: false,
      });
    }
  }, [editingAddress, addressForm]);

  const saveAddressMutation = useMutation({
    mutationFn: async (data: z.infer<typeof addressFormSchema>) => {
      if (editingAddress) {
        return apiRequest("PATCH", `/api/addresses/${editingAddress.id}`, data);
      } else {
        return apiRequest("POST", "/api/addresses", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addresses"] });
      setAddressDialogOpen(false);
      setEditingAddress(null);
      addressForm.reset();
      toast({
        title: "Success",
        description: `Address ${editingAddress ? 'updated' : 'added'} successfully`,
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: async (addressId: string) => {
      return apiRequest("DELETE", `/api/addresses/${addressId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addresses"] });
      toast({
        title: "Success",
        description: "Address deleted successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const setDefaultAddressMutation = useMutation({
    mutationFn: async (addressId: string) => {
      return apiRequest("POST", `/api/addresses/${addressId}/set-default`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addresses"] });
      toast({
        title: "Success",
        description: "Default address updated",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (orderItems: any[]) => {
      // Add each item from the order to cart
      for (const item of orderItems) {
        await apiRequest("POST", "/api/cart", { 
          dishId: item.dishId, 
          quantity: item.quantity 
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Items added to cart",
        description: "Order items have been added to your cart",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const userInitials = user?.firstName && user?.lastName 
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : user?.email?.[0]?.toUpperCase() || "U";

  const totalOrders = Array.isArray(orders) ? orders.length : 0;
  const totalSpent = Array.isArray(orders) ? orders.reduce((sum: number, order: any) => 
    sum + parseFloat(order.totalAmount), 0
  ) : 0;

  return (
    <>
      <Navbar onCartOpen={() => {}} />
      <div className="pt-16 min-h-screen bg-background py-12 px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Profile Info */}
            <Card className="md:w-1/3">
              <CardContent className="p-6 space-y-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={user?.profileImageUrl || ""} className="object-cover" />
                    <AvatarFallback className="text-2xl">{userInitials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-2xl font-bold" data-testid="text-user-name">
                      {user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : "User"}
                    </h2>
                    <p className="text-muted-foreground" data-testid="text-user-email">{user?.email}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gold/10 border border-gold/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Coins className="w-5 h-5 text-gold" />
                      <span className="font-semibold">Tokens</span>
                    </div>
                    <span className="font-mono text-xl font-bold text-gold" data-testid="text-user-tokens">
                      {user?.tokens || 0}
                    </span>
                  </div>

                  <Button 
                    asChild 
                    variant="destructive" 
                    className="w-full gap-2"
                    data-testid="button-logout"
                  >
                    <a href="/api/logout">
                      <LogOut className="w-4 h-4" />
                      Logout
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Stats & Orders */}
            <div className="md:w-2/3 space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                      <p className="text-2xl font-bold" data-testid="text-total-orders">{totalOrders}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
                      <Gift className="w-6 h-6 text-gold" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Spent</p>
                      <p className="text-2xl font-bold font-mono" data-testid="text-total-spent">
                        ${totalSpent.toFixed(2)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Delivery Addresses */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle>Delivery Addresses</CardTitle>
                  <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => {
                          setEditingAddress(null);
                          addressForm.reset();
                        }}
                        data-testid="button-add-address"
                      >
                        <Plus className="w-4 h-4" />
                        Add Address
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{editingAddress ? 'Edit' : 'Add'} Delivery Address</DialogTitle>
                      </DialogHeader>
                      <Form {...addressForm}>
                        <form onSubmit={addressForm.handleSubmit((data) => saveAddressMutation.mutate(data))} className="space-y-4">
                          <FormField
                            control={addressForm.control}
                            name="label"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Label</FormLabel>
                                <FormControl>
                                  <Input placeholder="Home, Work, etc." {...field} data-testid="input-address-label" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={addressForm.control}
                            name="street"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Street Address</FormLabel>
                                <FormControl>
                                  <Input placeholder="123 Main St" {...field} data-testid="input-address-street" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={addressForm.control}
                              name="city"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>City</FormLabel>
                                  <FormControl>
                                    <Input placeholder="City" {...field} data-testid="input-address-city" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={addressForm.control}
                              name="state"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>State</FormLabel>
                                  <FormControl>
                                    <Input placeholder="State" {...field} data-testid="input-address-state" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={addressForm.control}
                              name="zipCode"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>ZIP Code</FormLabel>
                                  <FormControl>
                                    <Input placeholder="12345" {...field} data-testid="input-address-zip" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={addressForm.control}
                              name="country"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Country</FormLabel>
                                  <FormControl>
                                    <Input placeholder="USA" {...field} data-testid="input-address-country" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <Button type="submit" className="w-full" disabled={saveAddressMutation.isPending} data-testid="button-save-address">
                            {saveAddressMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingAddress ? 'Update' : 'Add')} Address
                          </Button>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {addresses.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground" data-testid="display-no-addresses">
                      No addresses saved yet
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {addresses.map((address) => (
                        <div 
                          key={address.id} 
                          className="p-4 border border-white/10 rounded-lg flex justify-between items-start gap-4"
                          data-testid={`address-${address.id}`}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <MapPin className="w-4 h-4 text-muted-foreground" />
                              <p className="font-semibold">{address.label}</p>
                              {address.isDefault && (
                                <Badge variant="default" className="gap-1">
                                  <Star className="w-3 h-3 fill-current" />
                                  Default
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {address.street}, {address.city}, {address.state} {address.zipCode}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {!address.isDefault && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDefaultAddressMutation.mutate(address.id)}
                                disabled={setDefaultAddressMutation.isPending}
                                data-testid={`button-set-default-${address.id}`}
                              >
                                Set Default
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingAddress(address);
                                setAddressDialogOpen(true);
                              }}
                              data-testid={`button-edit-${address.id}`}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteAddressMutation.mutate(address.id)}
                              disabled={deleteAddressMutation.isPending}
                              data-testid={`button-delete-${address.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Order History */}
              <Card>
                <CardHeader>
                  <CardTitle>Order History</CardTitle>
                </CardHeader>
                <CardContent>
                  {!Array.isArray(orders) || orders.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground" data-testid="display-no-orders">
                      No orders yet
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order: any) => (
                        <div 
                          key={order.id} 
                          className="border border-white/10 rounded-lg overflow-hidden"
                          data-testid={`order-${order.id}`}
                        >
                          <div 
                            className="flex justify-between items-center p-4 cursor-pointer hover-elevate"
                            onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold">Order #{order.id.slice(0, 8)}</p>
                                <Badge 
                                  variant={order.paymentStatus === 'completed' ? 'default' : 'secondary'}
                                  className="capitalize"
                                >
                                  {order.paymentStatus}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {new Date(order.createdAt).toLocaleDateString()} • {Array.isArray(order.items) ? order.items.length : 0} items
                              </p>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <p className="font-mono font-bold text-lg">${order.totalAmount}</p>
                                {order.tokensUsed > 0 && (
                                  <p className="text-xs text-gold flex items-center gap-1">
                                    <Coins className="w-3 h-3" />
                                    {order.tokensUsed} tokens used
                                  </p>
                                )}
                              </div>
                              {expandedOrder === order.id ? (
                                <ChevronUp className="w-5 h-5 text-muted-foreground" />
                              ) : (
                                <ChevronDown className="w-5 h-5 text-muted-foreground" />
                              )}
                            </div>
                          </div>

                          {expandedOrder === order.id && (
                            <div className="border-t border-white/10 p-4 space-y-3 bg-card/50">
                              <div className="mb-3">
                                <p className="text-sm font-semibold mb-2">Order Status</p>
                                <div className="flex items-center gap-2">
                                  {order.orderStatus === 'pending' && (
                                    <>
                                      <Clock className="w-4 h-4 text-muted-foreground" />
                                      <span className="text-sm">Order Placed</span>
                                    </>
                                  )}
                                  {order.orderStatus === 'preparing' && (
                                    <>
                                      <Package className="w-4 h-4 text-gold" />
                                      <span className="text-sm text-gold">Preparing</span>
                                    </>
                                  )}
                                  {order.orderStatus === 'out_for_delivery' && (
                                    <>
                                      <Truck className="w-4 h-4 text-primary" />
                                      <span className="text-sm text-primary">Out for Delivery</span>
                                    </>
                                  )}
                                  {order.orderStatus === 'delivered' && (
                                    <>
                                      <CheckCircle className="w-4 h-4 text-green-500" />
                                      <span className="text-sm text-green-500">Delivered</span>
                                    </>
                                  )}
                                  {order.orderStatus === 'cancelled' && (
                                    <>
                                      <XCircle className="w-4 h-4 text-destructive" />
                                      <span className="text-sm text-destructive">Cancelled</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              {Array.isArray(order.items) && order.items.map((item: any, index: number) => (
                                <div key={index} className="flex justify-between items-center text-sm">
                                  <div>
                                    <p className="font-medium">{item.dishName}</p>
                                    <p className="text-muted-foreground">Quantity: {item.quantity}</p>
                                  </div>
                                  <p className="font-mono">${(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
                                </div>
                              ))}
                              <div className="pt-3 border-t border-white/10">
                                <Button
                                  variant="outline"
                                  className="w-full gap-2"
                                  onClick={() => reorderMutation.mutate(order.items)}
                                  disabled={reorderMutation.isPending}
                                  data-testid={`button-reorder-${order.id}`}
                                >
                                  <RotateCcw className="w-4 h-4" />
                                  Reorder
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
