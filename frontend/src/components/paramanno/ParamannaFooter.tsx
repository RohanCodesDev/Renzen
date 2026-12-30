import Footer19 from '@/components/ui/uiable-block-footer-19';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';

interface ParamannaFooterProps {
  onSelectCategory?: (category: string) => void;
}

export default function ParamannaFooter({ onSelectCategory }: ParamannaFooterProps) {
  const { openCart } = useCart();
  const { openChecklist } = useChecklist();

  const jumpToCategory = (category: string) => {
    onSelectCategory?.(category);
    document.getElementById('provisions')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Footer19
      variant="paramanna"
      brandMonogram="P"
      brandTitle="Paramanna"
      brandHref="/paramanna"
      description="Small-batch organic Indian pantry provisions. Wood-churned A2 Gir cow ghee, raw forest honey, cold-pressed oils, and heirloom spices sourced directly from partner farms."
      emailHref="mailto:hello@paramanna.in"
      mandalaSrc="/paramanna/mandalaSvgPar.svg"
      columns={[
        {
          title: 'Pantry',
          links: [
            { name: 'All Provisions', href: '#provisions', onClick: () => jumpToCategory('All') },
            { name: 'A2 Gir Cow Ghee', href: '#provisions', onClick: () => jumpToCategory('Ghee') },
            { name: 'Raw Forest Honey', href: '#provisions', onClick: () => jumpToCategory('Honey') },
            { name: 'Superfood Seeds', href: '#provisions', onClick: () => jumpToCategory('Seeds') },
            { name: 'Oils & Spices', href: '#provisions', onClick: () => jumpToCategory('Others') },
          ],
        },
        {
          title: 'Explore',
          links: [
            { name: 'Shop by Category', href: '#categories' },
            { name: 'Our Pantry', href: '#provisions' },
            { name: 'Saved Checklist', onClick: openChecklist },
            { name: 'Your Cart', onClick: openCart },
          ],
        },
        {
          title: 'Sister House',
          links: [
            { name: 'Renzen Beverages', href: '/renzen' },
            { name: 'Single-Estate Teas', href: '/renzen#tea-palette' },
            { name: 'Specialty Coffees', href: '/renzen#coffee-collection' },
            { name: 'House Portal', href: '/' },
          ],
        },
        {
          title: 'Standards',
          links: [
            { name: 'FSSAI Certified', href: '#provisions' },
            { name: 'India Organic', href: '#provisions' },
            { name: 'NABL Lab-Tested', href: '#provisions' },
            { name: 'Packed in Glass', href: '#provisions' },
          ],
        },
      ]}
      copyright={`© ${new Date().getFullYear()} Paramanna Organic Foods. All rights reserved.`}
      tagline="An atelier of The House of Paramanna"
    />
  );
}
