from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import get_user_model
from .models import Address


User = get_user_model()


class UserRegistrationForm(UserCreationForm):
    email = forms.EmailField(required=True)
    role = forms.ChoiceField(
        choices=User.ROLE_CHOICES,
        widget=forms.Select(attrs={'class': 'form-select'}),
        label='Rol'
    )

    class Meta:
        model = User
        fields = ('username', 'email', 'password1', 'password2', 'role', 'phone')
        widgets = {
            'username': forms.TextInput(attrs={'class': 'form-input', 'placeholder': 'Kullanıcı adı girin'}),
            'email': forms.EmailInput(attrs={'class': 'form-input', 'placeholder': 'E-posta adresi girin'}),
            'phone': forms.TextInput(attrs={'class': 'form-input', 'placeholder': 'Telefon numarası girin'}),
            'password1': forms.PasswordInput(attrs={'class': 'form-input', 'placeholder': 'Şifre girin'}),
            'password2': forms.PasswordInput(attrs={'class': 'form-input', 'placeholder': 'Şifreyi tekrar girin'}),
        }


class UserUpdateForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ('email', 'phone')
        widgets = {
            'email': forms.EmailInput(attrs={
                'class': 'form-input',
                'placeholder': 'E-posta adresinizi girin',
                'required': True
            }),
            'phone': forms.TextInput(attrs={
                'class': 'form-input',
                'placeholder': 'Telefon numaranızı girin',
                'pattern': '^[\+]?[0-9\s\-\(\)]{10,}$',
                'title': 'Geçerli bir telefon numarası girin'
            }),
        }
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['email'].required = True
        self.fields['phone'].required = False
        
        # Add custom error messages
        self.fields['email'].error_messages = {
            'required': 'E-posta adresi gereklidir.',
            'invalid': 'Geçerli bir e-posta adresi girin.'
        }
        self.fields['phone'].error_messages = {
            'invalid': 'Geçerli bir telefon numarası girin.'
        }
    
    def clean_phone(self):
        phone = self.cleaned_data.get('phone')
        if phone:
            # Remove all non-digit characters except +
            import re
            cleaned_phone = re.sub(r'[^\d+]', '', phone)
            if len(cleaned_phone) < 10:
                raise forms.ValidationError('Telefon numarası en az 10 haneli olmalıdır.')
        return phone


class AddressForm(forms.ModelForm):
    class Meta:
        model = Address
        fields = (
            'title', 'full_name', 'line1', 'line2', 'city', 'state', 'country', 'postcode', 'is_default'
        )


class UserRoleForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ('role',)


