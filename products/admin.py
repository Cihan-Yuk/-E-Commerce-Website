from django.contrib import admin
from django import forms
from .models import Category, Product

try:
    from cloudinary.forms import CloudinaryJsFileField
    CLOUDINARY_AVAILABLE = True
except ImportError:
    CLOUDINARY_AVAILABLE = False


class ProductAdminForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = '__all__'
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if CLOUDINARY_AVAILABLE:
            self.fields['image'] = CloudinaryJsFileField(
                options={
                    'folder': 'products',
                    'transformation': [
                        {'width': 400, 'height': 400, 'crop': 'fill'},
                        {'quality': 'auto'},
                        {'format': 'auto'}
                    ]
                },
                required=False
            )


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'parent', 'is_active')
    list_filter = ('is_active', 'parent')
    search_fields = ('name',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    form = ProductAdminForm
    list_display = ('name', 'category', 'seller', 'price', 'stock', 'is_active', 'image_preview')
    list_filter = ('category', 'is_active')
    search_fields = ('name', 'description', 'seller__username')
    list_editable = ('price', 'stock', 'is_active')
    autocomplete_fields = ('category', 'seller')
    readonly_fields = ('image_preview',)
    
    class Media:
        js = ('https://widget.cloudinary.com/v2.0/global/all.js',)
    
    def image_preview(self, obj):
        if obj.image:
            return f'<img src="{obj.image.url}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;">'
        return "Fotoğraf yok"
    image_preview.allow_tags = True
    image_preview.short_description = "Fotoğraf"

# Register your models here.
