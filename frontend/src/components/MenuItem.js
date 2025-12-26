import React, { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Plus, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const VIANDES = [
  'Kebab', 'Nuggets', 'Steak', 'Cordon Bleu', 'Tikka',
  'Tandoori', 'Tenders', 'Merguez', 'Escalope', 'Oriental'
];

const BOISSONS = [
  'Coca Cola', 'Coca Cherry', 'Coca Zéro', 'Lipton Ice Tea',
  'Oasis Tropical', 'Oasis Fraise', 'Fanta Orange', 'Fanta Citron',
  'Hawaï', 'Orangina', 'Sprite', 'Eau'
];

const SAUCES = [
  'Sauce Algérienne', 'Sauce Andalouse', 'Sauce Samouraï', 'Sauce Barbecue',
  'Sauce Curry', 'Sauce Blanche', 'Sauce Harissa', 'Sauce Ketchup',
  'Sauce Mayonnaise', 'Sauce Chili Thaï', 'Sauce Brésil', 'Sauce Fromagère'
];

const SUPPLEMENTS_NON_SAUCE = [
  { name: 'Fromage Cheddar', price: 1.50 },
  { name: 'Fromage Raclette', price: 1.50 },
  { name: 'Bacon', price: 1.50 },
  { name: 'Œuf', price: 1.50 },
  { name: 'Galette de Pomme de Terre', price: 1.50 },
  { name: 'Oignons Frits', price: 1.50 },
];

const MenuItem = ({ item }) => {
  const { addToCart } = useCart();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState('meats');
  const [selectedMeats, setSelectedMeats] = useState([]);
  const [selectedBoisson, setSelectedBoisson] = useState('');
  const [selectedSauces, setSelectedSauces] = useState([]);
  const [selectedSupplements, setSelectedSupplements] = useState([]);

  const needsMeatSelection = () => {
    const name = item.name.toLowerCase();
    return (name.includes('tacos') || name.includes('bowl') || name.includes('assiette')) &&
           (name.includes('simple') || name.includes('caprice') || name.includes('royal'));
  };

  const needsBoissonSelection = () => item.name.toLowerCase().includes('menu');

  const canHaveSupplements = () => {
    const name = item.name.toLowerCase();
    return name.includes('tacos') || name.includes('burger') || name.includes('sandwich') ||
           name.includes('bowl') || name.includes('assiette') || name.includes('naan') ||
           name.includes('tandoori') || name.includes('tikka') || name.includes('oriental') ||
           name.includes('kefta') || name.includes('palmer') || name.includes('raclette') ||
           name.includes('normand') || name.includes('suprême');
  };

  const getMeatCount = () => {
    const name = item.name.toLowerCase();
    if (name.includes('simple')) return 1;
    if (name.includes('caprice')) return 2;
    if (name.includes('royal')) return 3;
    return 0;
  };

  const handleMeatToggle = (meat) => {
    const meatCount = getMeatCount();
    if (selectedMeats.includes(meat)) {
      setSelectedMeats(selectedMeats.filter(m => m !== meat));
    } else {
      if (selectedMeats.length < meatCount) {
        setSelectedMeats([...selectedMeats, meat]);
      } else {
        toast.error(`Vous ne pouvez sélectionner que ${meatCount} viande(s)`);
      }
    }
  };

  const handleAddToCart = () => {
    // Tous les articles peuvent avoir des suppléments et boissons
    let initialStep = 'sauces';
    if (needsMeatSelection()) initialStep = 'meats';
    else if (needsBoissonSelection()) initialStep = 'boisson'; // Boisson obligatoire pour menus
    
    setCurrentStep(initialStep);
    setIsDialogOpen(true);
  };

  const handleNext = () => {
    if (currentStep === 'meats') {
      if (selectedMeats.length !== getMeatCount()) {
        toast.error(`Veuillez sélectionner ${getMeatCount()} viande(s)`);
        return;
      }
      setCurrentStep(needsBoissonSelection() ? 'boisson' : 'sauces');
    } else if (currentStep === 'boisson') {
      if (needsBoissonSelection() && !selectedBoisson) {
        toast.error('Veuillez sélectionner une boisson');
        return;
      }
      setCurrentStep('sauces');
    } else if (currentStep === 'sauces') {
      setCurrentStep('supplements');
    } else if (currentStep === 'supplements') {
      setCurrentStep('boisson_option'); // Nouvelle étape pour boisson optionnelle
    }
  };

  const handleBack = () => {
    if (currentStep === 'boisson_option') setCurrentStep('supplements');
    else if (currentStep === 'supplements') setCurrentStep('sauces');
    else if (currentStep === 'sauces') {
      if (needsBoissonSelection()) setCurrentStep('boisson');
      else if (needsMeatSelection()) setCurrentStep('meats');
    } else if (currentStep === 'boisson' && needsMeatSelection()) {
      setCurrentStep('meats');
    }
  };

  const handleConfirm = () => {
    const allSauces = [...selectedSauces];
    let saucePrice = Math.max(0, allSauces.length - 2) * 0.50;
    const supplementPrice = selectedSupplements.reduce((sum, s) => sum + s.price, 0);
    
    // Ajouter Sauce Fromagère au prix si sélectionnée
    if (allSauces.includes('Sauce Fromagère')) {
      saucePrice += 1.50;
    }
    
    // Ajouter 2€ pour boisson optionnelle si sélectionnée (sauf si menu avec boisson incluse)
    let boissonPrice = 0;
    if (selectedBoisson && !needsBoissonSelection()) {
      boissonPrice = 2.00;
    }
    
    const totalPrice = item.price + saucePrice + supplementPrice + boissonPrice;

    const itemWithExtras = {
      ...item,
      price: totalPrice,
      selectedMeats: selectedMeats.length > 0 ? selectedMeats : null,
      selectedBoisson: selectedBoisson || null,
      selectedSupplements: [
        ...selectedSauces.map(s => ({ name: s, price: 0 })),
        ...selectedSupplements
      ],
      displayName: selectedMeats.length > 0 ? `${item.name} (${selectedMeats.join(', ')})` : item.name
    };

    addToCart(itemWithExtras);
    toast.success(`${item.name} ajouté au panier`);
    setIsDialogOpen(false);
    setCurrentStep('meats');
    setSelectedMeats([]);
    setSelectedBoisson('');
    setSelectedSauces([]);
    setSelectedSupplements([]);
  };

  const getTitle = () => {
    if (currentStep === 'meats') return 'Choisissez vos viandes';
    if (currentStep === 'boisson') return 'Choisissez votre boisson';
    if (currentStep === 'sauces') return 'Choisissez vos sauces';
    if (currentStep === 'supplements') return 'Choisissez vos suppléments';
    if (currentStep === 'boisson_option') return 'Ajouter une boisson ?';
    return 'Personnalisation';
  };

  return (
    <>
      <Card className="overflow-hidden card-hover border border-border bg-card" data-testid={`menu-item-${item.id}`}>
        {item.image_url && (
          <div className="aspect-[4/3] overflow-hidden">
            <img src={item.image_url} alt={item.name} className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
          </div>
        )}
        <div className="p-6">
          <h3 className="text-xl font-heading font-semibold text-white mb-2 tracking-tight">{item.name}</h3>
          {item.description && <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{item.description}</p>}
          <div className="flex items-center justify-between">
            <span className="text-2xl font-heading font-bold text-primary">{item.price.toFixed(2)}€</span>
            <Button onClick={handleAddToCart} className="rounded-full btn-hover bg-primary hover:bg-primary/90 text-black font-semibold" size="icon" data-testid="add-to-cart-button">
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white text-xl font-heading">{getTitle()}</DialogTitle>
          </DialogHeader>

          {/* Étape Viandes */}
          {currentStep === 'meats' && (
            <div className="space-y-4">
              <p className="text-muted-foreground">Sélectionnez <span className="text-primary font-bold">{getMeatCount()}</span> viande(s)</p>
              <div className="grid grid-cols-2 gap-3">
                {VIANDES.map((meat) => (
                  <div key={meat} onClick={() => handleMeatToggle(meat)} 
                    className={`flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-all ${selectedMeats.includes(meat) ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                    <Checkbox checked={selectedMeats.includes(meat)} className="border-primary" />
                    <Label className="text-white cursor-pointer flex-1">{meat}</Label>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-4 border-t border-border">
                <span className="text-sm text-muted-foreground">{selectedMeats.length} / {getMeatCount()} sélectionnée(s)</span>
                <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-black font-semibold">Suivant</Button>
              </div>
            </div>
          )}

          {/* Étape Boisson */}
          {currentStep === 'boisson' && (
            <div className="space-y-4">
              <p className="text-muted-foreground">Sélectionnez votre boisson</p>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {BOISSONS.map((boisson) => (
                  <div key={boisson} onClick={() => setSelectedBoisson(boisson)}
                    className={`flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-all ${selectedBoisson === boisson ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                    <Checkbox checked={selectedBoisson === boisson} className="border-primary" />
                    <Label className="text-white cursor-pointer flex-1">{boisson}</Label>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-4 border-t border-border">
                {needsMeatSelection() && <Button onClick={handleBack} variant="outline" className="border-border text-white"><ArrowLeft className="w-4 h-4 mr-2" />Retour</Button>}
                <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-black font-semibold ml-auto">Suivant</Button>
              </div>
            </div>
          )}

          {/* Étape Sauces */}
          {currentStep === 'sauces' && (
            <div className="space-y-4">
              <div className="p-3 bg-primary/10 border border-primary/30 rounded-lg">
                <p className="text-sm text-primary font-semibold">🌶️ Sauces</p>
                <p className="text-xs text-muted-foreground">2 premières gratuites, puis +0.50€ par sauce</p>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {SAUCES.map((sauce) => (
                  <div key={sauce} onClick={() => {
                    if (selectedSauces.includes(sauce)) {
                      setSelectedSauces(selectedSauces.filter(s => s !== sauce));
                    } else {
                      setSelectedSauces([...selectedSauces, sauce]);
                    }
                  }}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${selectedSauces.includes(sauce) ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                    <div className="flex items-center space-x-2 flex-1">
                      <Checkbox checked={selectedSauces.includes(sauce)} className="border-primary" />
                      <Label className="text-white cursor-pointer">{sauce}</Label>
                    </div>
                    <span className="text-primary font-semibold">{sauce === 'Sauce Fromagère' ? '1.50€' : '🎁'}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-4 border-t border-border">
                {(needsMeatSelection() || needsBoissonSelection()) && <Button onClick={handleBack} variant="outline" className="border-border text-white"><ArrowLeft className="w-4 h-4 mr-2" />Retour</Button>}
                <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-black font-semibold ml-auto">Suivant</Button>
              </div>
            </div>
          )}

          {/* Étape Suppléments */}
          {currentStep === 'supplements' && (
            <div className="space-y-4">
              <div className="p-3 bg-card border border-border rounded-lg">
                <p className="text-sm text-white font-semibold">🧀 Suppléments</p>
                <p className="text-xs text-muted-foreground">1.50€ par supplément</p>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {SUPPLEMENTS_NON_SAUCE.map((supplement) => (
                  <div key={supplement.name} onClick={() => {
                    if (selectedSupplements.find(s => s.name === supplement.name)) {
                      setSelectedSupplements(selectedSupplements.filter(s => s.name !== supplement.name));
                    } else {
                      setSelectedSupplements([...selectedSupplements, supplement]);
                    }
                  }}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${selectedSupplements.find(s => s.name === supplement.name) ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                    <div className="flex items-center space-x-2 flex-1">
                      <Checkbox checked={selectedSupplements.find(s => s.name === supplement.name)} className="border-primary" />
                      <Label className="text-white cursor-pointer">{supplement.name}</Label>
                    </div>
                    <span className="text-primary font-semibold">+{supplement.price.toFixed(2)}€</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-4 border-t border-border">
                <Button onClick={handleBack} variant="outline" className="border-border text-white"><ArrowLeft className="w-4 h-4 mr-2" />Retour</Button>
                <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-black font-semibold ml-auto">Suivant</Button>
              </div>
            </div>
          )}

          {/* Étape Boisson Optionnelle (2€) */}
          {currentStep === 'boisson_option' && (
            <div className="space-y-4">
              <div className="p-3 bg-card border border-primary/30 rounded-lg">
                <p className="text-sm text-primary font-semibold">🥤 Boisson (Optionnel)</p>
                <p className="text-xs text-muted-foreground">+2.00€ par boisson</p>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                <div onClick={() => setSelectedBoisson('')}
                  className={`flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-all ${!selectedBoisson ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                  <Checkbox checked={!selectedBoisson} className="border-primary" />
                  <Label className="text-white cursor-pointer flex-1">Pas de boisson</Label>
                </div>
                {BOISSONS.map((boisson) => (
                  <div key={boisson} onClick={() => setSelectedBoisson(boisson)}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${selectedBoisson === boisson ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                    <div className="flex items-center space-x-2 flex-1">
                      <Checkbox checked={selectedBoisson === boisson} className="border-primary" />
                      <Label className="text-white cursor-pointer">{boisson}</Label>
                    </div>
                    <span className="text-primary font-semibold">+2.00€</span>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex justify-between text-sm"><span className="text-white">Prix de base:</span><span className="text-white">{item.price.toFixed(2)}€</span></div>
                {(selectedSauces.length > 0 || selectedSupplements.length > 0 || selectedBoisson) && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Suppléments:</span>
                    <span className="text-primary">+{(() => {
                      let price = Math.max(0, selectedSauces.length - 2) * 0.50;
                      if (selectedSauces.includes('Sauce Fromagère')) price += 1.50;
                      price += selectedSupplements.reduce((sum, s) => sum + s.price, 0);
                      if (selectedBoisson) price += 2.00;
                      return price.toFixed(2);
                    })()}€</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold"><span className="text-white">Total:</span>
                  <span className="text-primary">{(() => {
                    let price = item.price + Math.max(0, selectedSauces.length - 2) * 0.50;
                    if (selectedSauces.includes('Sauce Fromagère')) price += 1.50;
                    price += selectedSupplements.reduce((sum, s) => sum + s.price, 0);
                    if (selectedBoisson) price += 2.00;
                    return price.toFixed(2);
                  })()}€</span>
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleBack} variant="outline" className="flex-1 border-border text-white"><ArrowLeft className="w-4 h-4 mr-2" />Retour</Button>
                  <Button onClick={handleConfirm} className="flex-1 bg-primary hover:bg-primary/90 text-black font-semibold">Ajouter au panier</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MenuItem;
