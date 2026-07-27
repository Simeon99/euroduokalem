'use client'

import React, { useState } from 'react'

import { IoIosArrowForward, IoIosArrowBack } from "react-icons/io";
import HomeCarousel from './HomeCarousel';
import { Translation } from '../[lang]/dictionaries';
import { formatTextWithBreaks } from './ui/SplitText';

const HomeProducts = ({ t }: { t: Translation }) => {

  const [totalPages] = useState(6);
  const [currentCard, setCurrentCard] = useState(0);

  return (
    <div className='flex justify-center px-4 '>
      <div className='max-w-screen-sw w-full'>

        <div className='max-w-[1004px]  w-full flex flex-row justify-between items-end'>
          <h2 className='text-[24px] md:text-[40px] leading-none font-heading font-bold text-primary'>
            {/* Orkrijte naše najtraženije <br />
            sadnice voća */}
            {formatTextWithBreaks(t.home.mostWanted.title)}
          </h2>
          <div className='flex-1 flex flex-col max-md:w-full items-end '>

              <div className='flex flex-col items-center gap-[14px]'>
                <span>{currentCard + 1}/{totalPages}</span>
                <div className='flex flex-row gap-[10px]'>
                  <button
                    disabled={currentCard === 0}
                    onClick={() => setCurrentCard(prev => prev - 1)}
                    className={`z-10 hover:cursor-pointer`}
                  >
                    <IoIosArrowBack size={36} className={`text-primary ${currentCard === 0 && 'opacity-50'}`} />
                  </button>
                  <button
                    disabled={currentCard === totalPages-1}
                    onClick={() => setCurrentCard(prev => prev + 1)}
                    className={`z-10 hover:cursor-pointer  ${currentCard === totalPages-1 && 'opacity-50'}`}
                  >
                    <IoIosArrowForward className={`text-primary ${currentCard === totalPages-1 && 'opacity-50'}`} size={36} />
                  </button>
                </div>
            </div>

          </div>
        </div>
        <div className='max-w-screen-sw w-full mt-4'>
          <HomeCarousel t={t} setCurrentCard={setCurrentCard} currentCard={currentCard} />
        </div>
      </div>
    </div>
  )
}

export default HomeProducts