const {test, expect} = require('@playwright/test');
const path = require('path');
import * as XLSX from 'xlsx'
let totalprice=0;
test("shop data driven", async({page})=>{
    await page.goto("https://rahulshettyacademy.com/client/#/auth/login");
    await page.locator("#userEmail").fill("bhar@gmail.com");
    await page.locator("#userPassword").fill("Bhar@123");
    await page.locator("#login").click();
    await page.locator('.card').first().waitFor();
    const productNames = page.locator(".card").filter({
        has: page.locator("h5")
    });
    await expect(productNames.first()).toBeVisible();

    const excelpath=path.join(__dirname,'..','test-data','productNames.xlsx');

    const workbook = XLSX.readFile(excelpath);
    const sheet=workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);
    

    const pCount = await productNames.count();
    for (let i = 0; i < pCount; i++) {
        const productName = await productNames.nth(i).locator('h5').textContent();
        for(const row of data){
            if(productName.includes(row.Pname)){
                const priceText=await productNames.nth(i).locator(".text-muted").textContent();
                const price=Number(priceText.replace(/[^0-9.]/g,''));
                row.price=price;
                totalprice+=price;
                console.log(price);
                await productNames.nth(i).getByRole('button', {name: " Add To Cart"}).click();
                break;
            }
        }
    }
    data.push({
        Pname :'Total',
        price: totalprice
    })

    const updatedata=XLSX.utils.json_to_sheet(data);
    workbook.Sheets[workbook.SheetNames[0]]=updatedata
    XLSX.writeFile(workbook,excelpath);

    await page.locator('[routerlink="/dashboard/cart"]').click();

    const finalAmount= await page.locator("//div[@class='subtotal cf ng-star-inserted']//ul//li[2]").textContent();
    const finalPrice=Number(finalAmount.replace(/[^0-9.]/g,''));
    console.log(finalPrice);
    expect(finalPrice).toBe(totalprice);

    await page.locator("text=Checkout").click();
})