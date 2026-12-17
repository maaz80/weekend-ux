import { IoIosArrowForward, IoIosArrowDown } from "react-icons/io";

const ProgramsSidebar = ({ isActive, onClick, category }) => {
     return (
          <div
               onClick={onClick}
               className={`
        group relative overflow-hidden
        w-full md:w-56 2xl:w-64 min-h-12 md:min-h-11 2xl:min-h-12 
        rounded-md flex items-center justify-between gap-2
        text-[17px] font-semibold leading-snug text-left
        px-4 py-2 cursor-pointer 
        transition-[color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]

        ${isActive
                         ? 'text-white shadow-sm'
                    : 'bg-transparent text-zinc-900 hover:text-white'}
      `}
          >
               <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-md bg-linear-to-r from-zinc-800 to-zinc-900 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                         isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
               />

               <div className="relative z-10">{category}</div>

               {/* Desktop Icon */}
               <div className='relative z-10 hidden md:block shrink-0'>
                    <IoIosArrowForward className={`transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-sm ${isActive ? 'rotate-90 text-white' : 'text-zinc-400 group-hover:text-white/80'}`} />
               </div>

               {/* Mobile Icon */}
               <div className='relative z-10 md:hidden shrink-0'>
                    <IoIosArrowDown className={`transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-sm ${isActive ? 'rotate-180 text-white' : 'text-zinc-400 group-hover:text-white/80'}`} />
               </div>
          </div>
     )
}

export default ProgramsSidebar