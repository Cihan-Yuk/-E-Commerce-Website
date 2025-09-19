from django import forms
from .models import Product, Category

try:
    from cloudinary.forms import CloudinaryJsFileField
    CLOUDINARY_AVAILABLE = True
except ImportError:
    CLOUDINARY_AVAILABLE = False


class ProductForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = ['category', 'name', 'description', 'price', 'stock', 'image', 'is_active']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control', 'required': True}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'price': forms.NumberInput(attrs={'class': 'form-control', 'step': '0.01', 'required': True}),
            'stock': forms.NumberInput(attrs={'class': 'form-control', 'required': True}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'image': forms.FileInput(attrs={'class': 'form-control', 'accept': 'image/*'}),
        }
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Required field'ları işaretle
        self.fields['category'].required = True
        self.fields['name'].required = True
        self.fields['price'].required = True
        self.fields['stock'].required = True
        self.fields['image'].required = False
        
        # Category field'ına boş seçenek ekle
        self.fields['category'].empty_label = "Kategori seçin..."
        
        # Error mesajlarını özelleştir
        self.fields['name'].error_messages = {'required': 'Ürün adı gereklidir.'}
        self.fields['category'].error_messages = {'required': 'Kategori seçimi gereklidir.'}
        self.fields['price'].error_messages = {'required': 'Fiyat gereklidir.'}
        self.fields['stock'].error_messages = {'required': 'Stok miktarı gereklidir.'}


class CategoryForm(forms.ModelForm):
    class Meta:
        model = Category
        fields = ['name', 'parent', 'is_active']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
            'parent': forms.Select(attrs={'class': 'form-control'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }


class AdminProductForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = ['seller', 'category', 'name', 'description', 'price', 'stock', 'image', 'is_active']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control', 'required': True}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'price': forms.NumberInput(attrs={'class': 'form-control', 'step': '0.01', 'required': True}),
            'stock': forms.NumberInput(attrs={'class': 'form-control', 'required': True}),
            'is_active': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'image': forms.FileInput(attrs={'class': 'form-control', 'accept': 'image/*'}),
        }
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Required field'ları işaretle
        self.fields['seller'].required = True
        self.fields['category'].required = True
        self.fields['name'].required = True
        self.fields['price'].required = True
        self.fields['stock'].required = True
        self.fields['image'].required = False
        
        # Field'lara boş seçenek ekle
        self.fields['seller'].empty_label = "Satıcı seçin..."
        self.fields['category'].empty_label = "Kategori seçin..."
        
        # Error mesajlarını özelleştir
        self.fields['name'].error_messages = {'required': 'Ürün adı gereklidir.'}
        self.fields['category'].error_messages = {'required': 'Kategori seçimi gereklidir.'}
        self.fields['seller'].error_messages = {'required': 'Satıcı seçimi gereklidir.'}
        self.fields['price'].error_messages = {'required': 'Fiyat gereklidir.'}
        self.fields['stock'].error_messages = {'required': 'Stok miktarı gereklidir.'}


