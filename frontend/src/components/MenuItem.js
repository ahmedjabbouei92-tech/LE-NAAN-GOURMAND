import React, { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const VIANDES = [
  'Kebab',
  'Nuggets', 
  'Steak',
  'Cordon Bleu',
  'Tikka',
  'Tandoori',
  'Tenders',
  'Merguez',
  'Escalope',
  'Oriental'
];

const BOISSONS = [
  'Coca Cola',
  'Coca Cherry',
  'Coca Zéro',
  'Lipton Ice Tea',
  'Oasis Tropical',
  'Oasis Fraise',
  'Fanta Orange',
  'Fanta Citron',
  'Hawaï',
  'Orangina',
  'Sprite',
  'Eau'
];

const SUPPLEMENTS = [
  // Sauces en premier (2 premières gratuites)
  { name: 'Sauce Algérienne', price: 0.00 },
  { name: 'Sauce Andalouse', price: 0.00 },
  { name: 'Sauce Samouraï', price: 0.00 },
  { name: 'Sauce Barbecue', price: 0.00 },
  { name: 'Sauce Curry', price: 0.00 },
  { name: 'Sauce Blanche', price: 0.00 },
  { name: 'Sauce Harissa', price: 0.00 },
  { name: 'Sauce Ketchup', price: 0.00 },
  { name: 'Sauce Mayonnaise', price: 0.00 },
  { name: 'Sauce Chili Thaï', price: 0.00 },
  { name: 'Sauce Brésil', price: 0.00 },
  { name: 'Sauce Fromagère', price: 1.50 },
  // Suppléments ensuite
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
  const [currentStep, setCurrentStep] = useState('meats'); // 'meats' | 'boisson' | 'sauces' | 'supplements'
  const [selectedMeats, setSelectedMeats] = useState([]);
  const [selectedBoisson, setSelectedBoisson] = useState('');
  const [selectedSupplements, setSelectedSupplements] = useState([]);

  // Détecter si l'article nécessite une sélection de viande
  const needsMeatSelection = () => {
    const name = item.name.toLowerCase();
    return (
      (name.includes('tacos') || name.includes('bowl') || name.includes('assiette')) &&
      (name.includes('simple') || name.includes('caprice') || name.includes('royal'))
    );
  };

  // Détecter si l'article nécessite une sélection de boisson (Menu)
  const needsBoissonSelection = () => {
    const name = item.name.toLowerCase();
    return name.includes('menu');
  };

  // Détecter si l'article peut avoir des suppléments
  const canHaveSupplements = () => {
    const name = item.name.toLowerCase();
    
    // Exclure uniquement les accompagnements simples qui ne peuvent pas avoir de suppléments
    const excludedItems = [
      'frites classic',
      'stick mozza',
      'nuggets',
      'oignon rings',
      'wings',
      'camembert',
      'cheese naan'
    ];
    
    // Vérifier si l'article est dans la liste d'exclusion
    for (const excluded of excludedItems) {
      if (name === excluded || name.startsWith(excluded + ' x')) {
        return false;
      }
    }
    
    // Tous les autres articles peuvent avoir des suppléments
    return (
      name.includes('tacos') || 
      name.includes('burger') || 
      name.includes('sandwich') ||
      name.includes('bowl') ||
      name.includes('assiette') ||
      name.includes('naan') ||
      name.includes('tandoori') ||
      name.includes('tikka') ||
      name.includes('oriental') ||
      name.includes('kefta') ||
      name.includes('palmer') ||
      name.includes('raclette') ||
      name.includes('normand') ||
      name.includes('suprême') ||
      name.includes('cordon bleu') ||
      name.includes('tenders') ||
      name.includes('steak') ||
      name.includes('escalope') ||
      name.includes('kebab') ||
      name.includes('merguez') ||
      name.includes('végétarien') ||
      name.includes('gourmand') ||
      name.includes('cheese') ||
      name.includes('chicken') ||
      name.includes('végé') ||
      name.includes('bacon') ||
      name.includes('frites cheddar') // Frites avec garniture peuvent avoir des suppléments
    );
  };

  // Déterminer le nombre de viandes à sélectionner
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

  const handleSupplementToggle = (supplement) => {
    if (selectedSupplements.find(s => s.name === supplement.name)) {
      setSelectedSupplements(selectedSupplements.filter(s => s.name !== supplement.name));
    } else {
      setSelectedSupplements([...selectedSupplements, supplement]);
    }
  };

  const handleAddToCart = () => {
    // Déterminer l'étape initiale
    let initialStep = 'sauces'; // Par défaut on commence par les sauces
    
    if (needsMeatSelection()) {
      initialStep = 'meats';
    } else if (needsBoissonSelection()) {
      initialStep = 'boisson';
    }
    
    setCurrentStep(initialStep);
    setIsDialogOpen(true);
  };

  const handleNextStep = () => {
    if (currentStep === 'meats') {
      const meatCount = getMeatCount();
      if (selectedMeats.length !== meatCount) {
        toast.error(`Veuillez sélectionner ${meatCount} viande(s)`);
        return;
      }
      // Après les viandes, aller vers boisson si c'est un menu, sinon vers sauces
      if (needsBoissonSelection()) {
        setCurrentStep('boisson');
      } else {
        setCurrentStep('sauces');
      }
    } else if (currentStep === 'boisson') {
      if (!selectedBoisson) {
        toast.error('Veuillez sélectionner une boisson');
        return;
      }
      setCurrentStep('sauces');
    } else if (currentStep === 'sauces') {
      setCurrentStep('supplements');
    }
  };

  const handlePreviousStep = () => {
    if (currentStep === 'supplements') {
      setCurrentStep('sauces');
    } else if (currentStep === 'sauces') {
      if (needsBoissonSelection()) {
        setCurrentStep('boisson');
      } else if (needsMeatSelection()) {
        setCurrentStep('meats');
      }
    } else if (currentStep === 'boisson') {
      if (needsMeatSelection()) {
        setCurrentStep('meats');
      }
    }
  };

  const canGoNext = () => {
    if (currentStep === 'meats') {
      return selectedMeats.length === getMeatCount();
    } else if (currentStep === 'boisson') {
      return selectedBoisson !== '';
    }
    return true;
  };

  const confirmSelection = () => {
    // Check meat selection if needed
    if (needsMeatSelection()) {
      const meatCount = getMeatCount();
      if (selectedMeats.length !== meatCount) {
        toast.error(`Veuillez sélectionner ${meatCount} viande(s)`);
        return;
      }
    }

    // Check boisson selection if needed
    if (needsBoissonSelection() && !selectedBoisson) {
      toast.error('Veuillez sélectionner une boisson');
      return;
    }

    // Calculate supplements price with sauce rule (2 first sauces free, then 0.50€ each)
    const sauces = selectedSupplements.filter(s => s.name.includes('Sauce'));
    const otherSupplements = selectedSupplements.filter(s => !s.name.includes('Sauce'));
    
    let supplementsTotal = otherSupplements.reduce((sum, s) => sum + s.price, 0);
    
    // First 2 sauces are free, then 0.50€ each
    if (sauces.length > 2) {
      supplementsTotal += (sauces.length - 2) * 0.50;
    }
    
    const totalPrice = item.price + supplementsTotal;

    const itemWithExtras = {
      ...item,
      price: totalPrice,
      originalPrice: item.price,
      selectedMeats: selectedMeats.length > 0 ? selectedMeats : null,
      selectedBoisson: selectedBoisson || null,
      selectedSupplements: selectedSupplements.length > 0 ? selectedSupplements : null,
      saucesCount: sauces.length,
      displayName: selectedMeats.length > 0 
        ? `${item.name} (${selectedMeats.join(', ')})`
        : item.name
    };

    addToCart(itemWithExtras);
    toast.success(`${item.name} ajouté au panier`, {
      style: {
        background: '#1A1A1A',
        color: '#FFFFFF',
        border: '1px solid #333333'
      }
    });
    setIsDialogOpen(false);
    setSelectedMeats([]);
    setSelectedBoisson('');
    setSelectedSupplements([]);
    setShowSupplements(false);
  };

  return (
    <>
      <Card 
        className="overflow-hidden card-hover border border-border bg-card"
        data-testid={`menu-item-${item.id}`}
      >
        {item.image_url && (
          <div className="aspect-[4/3] overflow-hidden">
            <img 
              src={item.image_url} 
              alt={item.name}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              data-testid="menu-item-image"
            />
          </div>
        )}
        <div className="p-6">
          <h3 
            className="text-xl font-heading font-semibold text-white mb-2 tracking-tight"
            data-testid="menu-item-name"
          >
            {item.name}
          </h3>
          {item.description && (
            <p 
              className="text-sm text-muted-foreground mb-4 leading-relaxed"
              data-testid="menu-item-description"
            >
              {item.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <span 
              className="text-2xl font-heading font-bold text-primary"
              data-testid="menu-item-price"
            >
              {item.price.toFixed(2)}€
            </span>
            <Button 
              onClick={handleAddToCart}
              className="rounded-full btn-hover bg-primary hover:bg-primary/90 text-black font-semibold"
              size="icon"
              data-testid="add-to-cart-button"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Dialog for meat selection, boisson and supplements */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white text-xl font-heading">
              {!showSupplements 
                ? (needsMeatSelection() ? 'Choisissez vos viandes' : needsBoissonSelection() ? 'Choisissez votre boisson' : 'Ajoutez des suppléments')
                : 'Ajoutez des suppléments'}
            </DialogTitle>
          </DialogHeader>
          
          {!showSupplements && needsMeatSelection() ? (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Sélectionnez <span className="text-primary font-bold">{getMeatCount()}</span> viande(s)
              </p>
              <div className="grid grid-cols-2 gap-3">
                {VIANDES.map((meat) => (
                  <div
                    key={meat}
                    onClick={() => handleMeatToggle(meat)}
                    className={`flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedMeats.includes(meat)
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                    data-testid={`meat-option-${meat}`}
                  >
                    <Checkbox
                      checked={selectedMeats.includes(meat)}
                      className="border-primary"
                    />
                    <Label className="text-white cursor-pointer flex-1">{meat}</Label>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-border">
                <span className="text-sm text-muted-foreground">
                  {selectedMeats.length} / {getMeatCount()} sélectionnée(s)
                </span>
                <Button
                  onClick={() => {
                    const meatCount = getMeatCount();
                    if (selectedMeats.length !== meatCount) {
                      toast.error(`Veuillez sélectionner ${meatCount} viande(s)`);
                      return;
                    }
                    setShowSupplements(true);
                  }}
                  className="bg-primary hover:bg-primary/90 text-black font-semibold"
                  data-testid="next-supplements"
                >
                  Suivant
                </Button>
              </div>
            </div>
          ) : !showSupplements && needsBoissonSelection() ? (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Sélectionnez votre boisson
              </p>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {BOISSONS.map((boisson) => (
                  <div
                    key={boisson}
                    onClick={() => setSelectedBoisson(boisson)}
                    className={`flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedBoisson === boisson
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                    data-testid={`boisson-option-${boisson}`}
                  >
                    <Checkbox
                      checked={selectedBoisson === boisson}
                      className="border-primary"
                    />
                    <Label className="text-white cursor-pointer flex-1">{boisson}</Label>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-border">
                <span className="text-sm text-muted-foreground">
                  {selectedBoisson ? '1 boisson sélectionnée' : 'Aucune boisson'}
                </span>
                {canHaveSupplements() ? (
                  <Button
                    onClick={() => {
                      if (!selectedBoisson) {
                        toast.error('Veuillez sélectionner une boisson');
                        return;
                      }
                      setShowSupplements(true);
                    }}
                    className="bg-primary hover:bg-primary/90 text-black font-semibold"
                  >
                    Suivant
                  </Button>
                ) : (
                  <Button
                    onClick={confirmSelection}
                    disabled={!selectedBoisson}
                    className="bg-primary hover:bg-primary/90 text-black font-semibold"
                  >
                    Ajouter au panier
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Sélectionnez vos suppléments (optionnel)
              </p>
              
              {/* Section Sauces */}
              <div className="space-y-3">
                <div className="p-3 bg-primary/10 border border-primary/30 rounded-lg">
                  <p className="text-sm text-primary font-semibold">🌶️ Sauces</p>
                  <p className="text-xs text-muted-foreground">2 premières gratuites, puis +0.50€ par sauce</p>
                </div>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {SUPPLEMENTS.filter(s => s.name.includes('Sauce')).map((supplement) => (
                    <div
                      key={supplement.name}
                      onClick={() => handleSupplementToggle(supplement)}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedSupplements.find(s => s.name === supplement.name)
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                      data-testid={`supplement-option-${supplement.name}`}
                    >
                      <div className="flex items-center space-x-2 flex-1">
                        <Checkbox
                          checked={selectedSupplements.find(s => s.name === supplement.name)}
                          className="border-primary"
                        />
                        <Label className="text-white cursor-pointer">{supplement.name}</Label>
                      </div>
                      <span className="text-primary font-semibold">
                        {supplement.price > 0 ? `${supplement.price.toFixed(2)}€` : '🎁'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section Suppléments */}
              <div className="space-y-3">
                <div className="p-3 bg-card border border-border rounded-lg">
                  <p className="text-sm text-white font-semibold">🧀 Suppléments</p>
                  <p className="text-xs text-muted-foreground">1.50€ par supplément</p>
                </div>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {SUPPLEMENTS.filter(s => !s.name.includes('Sauce')).map((supplement) => (
                    <div
                      key={supplement.name}
                      onClick={() => handleSupplementToggle(supplement)}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedSupplements.find(s => s.name === supplement.name)
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                      data-testid={`supplement-option-${supplement.name}`}
                    >
                      <div className="flex items-center space-x-2 flex-1">
                        <Checkbox
                          checked={selectedSupplements.find(s => s.name === supplement.name)}
                          className="border-primary"
                        />
                        <Label className="text-white cursor-pointer">{supplement.name}</Label>
                      </div>
                      <span className="text-primary font-semibold">
                        +{supplement.price.toFixed(2)}€
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex justify-between">
                  <span className="text-white">Prix de base:</span>
                  <span className="text-white">{item.price.toFixed(2)}€</span>
                </div>
                {selectedSupplements.length > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Suppléments:</span>
                      <span className="text-primary">
                        +{(() => {
                          const sauces = selectedSupplements.filter(s => s.name.includes('Sauce'));
                          const others = selectedSupplements.filter(s => !s.name.includes('Sauce'));
                          let total = others.reduce((sum, s) => sum + s.price, 0);
                          if (sauces.length > 2) {
                            total += (sauces.length - 2) * 0.50;
                          }
                          return total.toFixed(2);
                        })()}€
                      </span>
                    </div>
                    {(() => {
                      const sauces = selectedSupplements.filter(s => s.name.includes('Sauce'));
                      if (sauces.length > 0) {
                        return (
                          <div className="text-xs text-muted-foreground">
                            {sauces.length <= 2 
                              ? `${sauces.length} sauce(s) - Gratuites`
                              : `${sauces.length} sauces - 2 gratuites, ${sauces.length - 2} payante(s) (+${((sauces.length - 2) * 0.50).toFixed(2)}€)`
                            }
                          </div>
                        );
                      }
                    })()}
                  </>
                )}
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-white">Total:</span>
                  <span className="text-primary">
                    {(() => {
                      const sauces = selectedSupplements.filter(s => s.name.includes('Sauce'));
                      const others = selectedSupplements.filter(s => !s.name.includes('Sauce'));
                      let supplementsTotal = others.reduce((sum, s) => sum + s.price, 0);
                      if (sauces.length > 2) {
                        supplementsTotal += (sauces.length - 2) * 0.50;
                      }
                      return (item.price + supplementsTotal).toFixed(2);
                    })()}€
                  </span>
                </div>
                <div className="flex space-x-2">
                  {(needsMeatSelection() || needsBoissonSelection()) && (
                    <Button
                      onClick={() => setShowSupplements(false)}
                      variant="outline"
                      className="flex-1 border-border text-white"
                    >
                      Retour
                    </Button>
                  )}
                  <Button
                    onClick={confirmSelection}
                    className="flex-1 bg-primary hover:bg-primary/90 text-black font-semibold"
                    data-testid="confirm-selection"
                  >
                    Ajouter au panier
                  </Button>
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