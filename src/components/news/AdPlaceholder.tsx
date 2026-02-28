 import { cn } from '@/lib/utils';
 
 interface AdPlaceholderProps {
   className?: string;
 }
 
 export function AdPlaceholder({ className }: AdPlaceholderProps) {
   return (
     <div
       className={cn(
         'hidden lg:flex flex-col items-center justify-center',
         'bg-secondary/50 border border-border rounded-lg',
         'min-h-[280px] p-4',
         className
       )}
     >
       <div className="text-xs text-muted-foreground mb-2">Sponsored</div>
       <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-border rounded bg-background/50">
         <span className="text-sm text-muted-foreground">Ad Space</span>
       </div>
     </div>
   );
 }